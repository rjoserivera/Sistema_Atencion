/**
 * PATCH /api/admin/citas/[id]
 *
 * Permite al administrador autenticado cancelar, reagendar o marcar como
 * atendida cualquier cita. No aplica RN07 (sin límite de anticipación).
 *
 * Body: { accion: "cancelar" | "atendida" | "reagendar", fecha?, hora? }
 *
 * Respuestas:
 *   200 { ok: true, cita? }
 *   400 { error: "datos inválidos" }
 *   401 { error: "no autorizado" }
 *   404 { error: "cita no encontrada" }
 *   409 { error: "hora ocupada" }
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';
import { aInstanteUTC } from '@/components/reserva/fechas';

const DURACION_MINUTOS = 30;

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  const { id } = await params;

  let body: { accion?: string; fecha?: string; hora?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const { accion, fecha, hora } = body;

  if (!accion || !['cancelar', 'atendida', 'reagendar'].includes(accion)) {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  if (accion === 'reagendar') {
    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !hora || !/^\d{2}:\d{2}$/.test(hora)) {
      return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
    }
  }

  const supabase = createAdminSupabaseClient();

  const { data: cita, error: errBuscar } = await supabase
    .from('citas')
    .select('id, inicio, estado')
    .eq('id', id)
    .maybeSingle();

  if (errBuscar) {
    console.error('PATCH /api/admin/citas/[id]:', errBuscar);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
  if (!cita) {
    return NextResponse.json({ error: 'cita no encontrada' }, { status: 404 });
  }

  if (accion === 'cancelar') {
    const { error } = await supabase
      .from('citas')
      .update({ estado: 'cancelada', cancelada_en: new Date().toISOString() })
      .eq('id', id);
    if (error) {
      console.error('PATCH admin cancelar:', error);
      return NextResponse.json({ error: 'error interno' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (accion === 'atendida') {
    const { error } = await supabase
      .from('citas')
      .update({ estado: 'atendida' })
      .eq('id', id);
    if (error) {
      console.error('PATCH admin atendida:', error);
      return NextResponse.json({ error: 'error interno' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  // reagendar
  const nuevoInicio = aInstanteUTC(fecha!, hora!);
  const nuevoFin = new Date(nuevoInicio.getTime() + DURACION_MINUTOS * 60 * 1000);

  const { data: citaActualizada, error: errUpdate } = await supabase
    .from('citas')
    .update({ inicio: nuevoInicio.toISOString(), fin: nuevoFin.toISOString() })
    .eq('id', id)
    .select('id, inicio, fin')
    .single();

  if (errUpdate) {
    if (errUpdate.code === '23505') {
      return NextResponse.json({ error: 'hora ocupada' }, { status: 409 });
    }
    console.error('PATCH admin reagendar:', errUpdate);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, cita: citaActualizada });
}
