import { NextRequest, NextResponse } from 'next/server';
import { querySupabase, resolverIdEmpresa, resolverContextoEmpresa, esUuidValido, contienePayloadPeligroso } from '@/lib/supabase';
import { obtenerFechaHoyPeru } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const idEmpresa = resolverIdEmpresa(req);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión no válida.' }, { status: 401 });
    }
    const [empleados, departamentos, horarios] = await Promise.all([
      querySupabase<any[]>(`empleados?id_empresa=eq.${idEmpresa}&select=id,nombre,apellido,dni,cargo,codigo_biometrico,foto_url,descripcion_facial,id_departamento,id_horario,departamentos(nombre),horarios(id,descripcion,hora_entrada,hora_salida)&activo=eq.true&order=created_at.asc`),
      querySupabase<any[]>(`departamentos?id_empresa=eq.${idEmpresa}&select=id,nombre&activo=eq.true&order=nombre.asc`),
      querySupabase<any[]>(`horarios?id_empresa=eq.${idEmpresa}&select=id,descripcion,hora_entrada,hora_salida,dias,tolerancia_minutos&activo=eq.true&order=created_at.asc`),
    ]);
    return NextResponse.json({
      ok: true,
      empleados: Array.isArray(empleados) ? empleados : [],
      departamentos: Array.isArray(departamentos) ? departamentos : [],
      horarios: Array.isArray(horarios) ? horarios : [],
    });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { nombre, apellido, dni, cargo = 'Colaborador', id_departamento, id_horario, id_empresa: bodyEmpresaId, foto, foto_url, descripcion_facial } = (await req.json()) || {};
    if (!nombre?.trim() || !apellido?.trim() || !dni?.trim()) {
      return NextResponse.json({ ok: false, error: 'Nombre, apellido y DNI son obligatorios.' }, { status: 400 });
    }
    if ([nombre, apellido, dni, cargo].some(contienePayloadPeligroso)) {
      return NextResponse.json({ ok: false, error: 'Entrada no permitida.' }, { status: 400 });
    }

    const cleanDni = String(dni).trim();
    if (!/^\d{8,12}$/.test(cleanDni)) {
      return NextResponse.json({ ok: false, error: 'El DNI debe tener entre 8 y 12 dígitos numéricos.' }, { status: 400 });
    }

    const { idEmpresa } = resolverContextoEmpresa(req, bodyEmpresaId);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión o empresa no válida.' }, { status: 401 });
    }

    const idDepartamentoFinal = esUuidValido(id_departamento) ? String(id_departamento).trim() : null;
    let idHorarioFinal = esUuidValido(id_horario) ? String(id_horario).trim() : null;
    if (!idHorarioFinal) {
      const turnos = await querySupabase<any[]>(`horarios?id_empresa=eq.${idEmpresa}&activo=eq.true&limit=1`);
      idHorarioFinal = Array.isArray(turnos) && turnos[0] ? turnos[0].id : null;
    }

    const existenteData = await querySupabase<any[]>(
      `empleados?id_empresa=eq.${idEmpresa}&dni=eq.${encodeURIComponent(cleanDni)}&select=id,nombre,apellido,activo&limit=1`
    );
    const existente = Array.isArray(existenteData) && existenteData[0] ? existenteData[0] : null;
    if (existente?.activo) {
      return NextResponse.json(
        { ok: false, error: 'Ya existe un colaborador registrado con ese DNI en la empresa.' },
        { status: 400 }
      );
    }

    const codigoBiometrico = `BIO-${cleanDni.slice(-4) || Math.floor(1000 + Math.random() * 9000)}`;
    const empPayload = {
      id_empresa: idEmpresa,
      id_departamento: idDepartamentoFinal,
      id_horario: idHorarioFinal,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      dni: cleanDni,
      cargo: cargo.trim(),
      codigo_biometrico: codigoBiometrico,
      foto_url: foto_url || foto || null,
      descripcion_facial: Array.isArray(descripcion_facial) ? descripcion_facial : null,
      punto_acceso_habitual: 'Acceso Principal',
      activo: true,
    };

    const res = existente
      ? await querySupabase<any[]>(`empleados?id=eq.${existente.id}&id_empresa=eq.${idEmpresa}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(empPayload),
        })
      : await querySupabase<any[]>('empleados', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(empPayload),
        });

    const creado = Array.isArray(res) && res[0] ? res[0] : null;
    if (!creado) return NextResponse.json({ ok: false, error: 'Error al crear empleado.' }, { status: 400 });

    const fechaHoy = obtenerFechaHoyPeru();
    const asistExistente = await querySupabase<any[]>(
      `asistencias?id_empleado=eq.${creado.id}&fecha=eq.${fechaHoy}&select=id&limit=1`
    );
    if (!Array.isArray(asistExistente) || asistExistente.length === 0) {
      querySupabase('asistencias', {
        method: 'POST',
        body: JSON.stringify({
          id_empresa: idEmpresa,
          id_empleado: creado.id,
          fecha: fechaHoy,
          estado: 'FALTA',
          metodo: 'SISTEMA',
          punto_acceso: 'Sin registro',
          observacion: 'Nuevo colaborador registrado',
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      empleado: creado,
      mensaje: `Colaborador ${creado.nombre} ${creado.apellido} (${codigoBiometrico}) registrado.`,
    });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const idEmpresa = resolverIdEmpresa(req);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión no válida.' }, { status: 401 });
    }

    const { idEmpleado, id_horario, id_departamento, foto_url, descripcion_facial } = (await req.json()) || {};
    if (!idEmpleado || !esUuidValido(idEmpleado)) return NextResponse.json({ ok: false, error: 'ID inválido.' }, { status: 400 });

    const updates: Record<string, any> = {};
    if (id_horario !== undefined) updates.id_horario = esUuidValido(id_horario) ? id_horario : null;
    if (id_departamento !== undefined) updates.id_departamento = esUuidValido(id_departamento) ? id_departamento : null;
    if (foto_url !== undefined) updates.foto_url = foto_url || null;
    if (descripcion_facial !== undefined) {
      updates.descripcion_facial = Array.isArray(descripcion_facial) ? descripcion_facial : null;
    }

    const res = await querySupabase<any[]>(`empleados?id=eq.${idEmpleado}&id_empresa=eq.${idEmpresa}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(updates),
    });

    if (!Array.isArray(res) || res.length === 0) {
      return NextResponse.json({ ok: false, error: 'Colaborador no encontrado en tu empresa.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, mensaje: 'Colaborador actualizado.', empleado: res[0] });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const idEmpresa = resolverIdEmpresa(req);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión no válida.' }, { status: 401 });
    }

    const id = req.nextUrl.searchParams.get('id');
    if (!id || !esUuidValido(id)) return NextResponse.json({ ok: false, error: 'ID inválido.' }, { status: 400 });

    await querySupabase(`asistencias?id_empleado=eq.${id}&id_empresa=eq.${idEmpresa}`, { method: 'DELETE' });
    const deleted = await querySupabase<any[]>(`empleados?id=eq.${id}&id_empresa=eq.${idEmpresa}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' },
    });
    if (!Array.isArray(deleted) || deleted.length === 0) {
      return NextResponse.json({ ok: false, error: 'Colaborador no encontrado en tu empresa.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, mensaje: 'Colaborador eliminado.' });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
