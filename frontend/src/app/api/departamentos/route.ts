import { NextRequest, NextResponse } from 'next/server';
import { querySupabase, resolverIdEmpresa, resolverContextoEmpresa, esUuidValido, contienePayloadPeligroso } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const idEmpresa = resolverIdEmpresa(req);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión no válida.' }, { status: 401 });
    }
    const data = await querySupabase<any[]>(`departamentos?id_empresa=eq.${idEmpresa}&activo=eq.true&order=nombre.asc`);
    return NextResponse.json({ ok: true, departamentos: Array.isArray(data) ? data : [] });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { nombre, id_empresa: bodyEmpresaId } = (await req.json()) || {};
    if (!nombre?.trim()) return NextResponse.json({ ok: false, error: 'El nombre es obligatorio.' }, { status: 400 });
    if (contienePayloadPeligroso(nombre)) return NextResponse.json({ ok: false, error: 'Entrada no permitida.' }, { status: 400 });

    const { idEmpresa } = resolverContextoEmpresa(req, bodyEmpresaId);
    if (!esUuidValido(idEmpresa)) {
      return NextResponse.json({ ok: false, error: 'Sesión o empresa no válida.' }, { status: 401 });
    }

    const res = await querySupabase<any[]>('departamentos', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ id_empresa: idEmpresa, nombre: nombre.trim(), activo: true }),
    });

    const creado = Array.isArray(res) && res[0] ? res[0] : null;
    return creado
      ? NextResponse.json({ ok: true, departamento: creado, mensaje: `Departamento "${creado.nombre}" creado.` })
      : NextResponse.json({ ok: false, error: 'No se pudo crear el departamento.' }, { status: 400 });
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

    await querySupabase(`empleados?id_departamento=eq.${id}&id_empresa=eq.${idEmpresa}`, {
      method: 'PATCH',
      body: JSON.stringify({ id_departamento: null }),
    });
    const deleted = await querySupabase<any[]>(`departamentos?id=eq.${id}&id_empresa=eq.${idEmpresa}`, {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' },
    });
    if (!Array.isArray(deleted) || deleted.length === 0) {
      return NextResponse.json({ ok: false, error: 'Departamento no encontrado en tu empresa.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, mensaje: 'Departamento eliminado.' });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
