import { NextRequest, NextResponse } from 'next/server';
import { querySupabase, resolverIdEmpresa, resolverContextoEmpresa, esUuidValido, contienePayloadPeligroso } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const idEmpresa = resolverIdEmpresa(req);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión no válida.' }, { status: 401 });
    }
    const horarios = await querySupabase<any[]>(`horarios?id_empresa=eq.${idEmpresa}&activo=eq.true&order=created_at.asc`);
    return NextResponse.json({ ok: true, turnos: Array.isArray(horarios) ? horarios : [] });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { descripcion, hora_entrada, hora_salida, dias = 'Lunes a Viernes', tolerancia_minutos = 10, id_empresa: bodyEmpresaId } = (await req.json()) || {};
    if (!descripcion?.trim() || !hora_entrada || !hora_salida) {
      return NextResponse.json({ ok: false, error: 'Descripción, entrada y salida son obligatorios.' }, { status: 400 });
    }
    if (contienePayloadPeligroso(descripcion) || contienePayloadPeligroso(dias)) {
      return NextResponse.json({ ok: false, error: 'Entrada no permitida.' }, { status: 400 });
    }

    const { idEmpresa } = resolverContextoEmpresa(req, bodyEmpresaId);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión o empresa no válida.' }, { status: 401 });
    }
    const hEntrada = hora_entrada.length === 5 ? `${hora_entrada}:00` : hora_entrada;
    const hSalida = hora_salida.length === 5 ? `${hora_salida}:00` : hora_salida;

    const res = await querySupabase<any[]>('horarios', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        id_empresa: idEmpresa,
        descripcion: descripcion.trim(),
        dias: dias.trim(),
        hora_entrada: hEntrada,
        hora_salida: hSalida,
        tolerancia_minutos: Number(tolerancia_minutos) || 10,
        activo: true,
      }),
    });

    const creado = Array.isArray(res) && res[0] ? res[0] : null;
    return creado
      ? NextResponse.json({ ok: true, turno: creado, mensaje: `Turno "${creado.descripcion}" creado.` })
      : NextResponse.json({ ok: false, error: 'No se pudo crear el turno.' }, { status: 400 });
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

    await querySupabase(`empleados?id_horario=eq.${id}&id_empresa=eq.${idEmpresa}`, {
      method: 'PATCH',
      body: JSON.stringify({ id_horario: null }),
    });
    const deleted = await querySupabase<any[]>(`horarios?id=eq.${id}&id_empresa=eq.${idEmpresa}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' },
    });
    if (!Array.isArray(deleted) || deleted.length === 0) {
      return NextResponse.json({ ok: false, error: 'Turno no encontrado en tu empresa.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, mensaje: 'Turno eliminado correctamente.' });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
