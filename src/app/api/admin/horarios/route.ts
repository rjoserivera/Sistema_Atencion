/**
 * GET  /api/admin/horarios  — Lista los horarios de atención configurados.
 * PUT  /api/admin/horarios  — Actualiza un horario de un día específico.
 *
 * PUT body: { dia_semana: number, hora_apertura: string, hora_cierre: string, duracion_minutos?: number }
 *
 * Respuestas PUT:
 *   200 { ok: true, horario }
 *   400 { error: "datos inválidos" }
 *   401 { error: "no autorizado" }
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';

export async function GET() {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  const supabase = createAdminSupabaseClient();
  const { data, error } = await supabase
    .from('horarios')
    .select('*')
    .order('dia_semana');

  if (error) {
    console.error('GET /api/admin/horarios:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ horarios: data });
}

export async function PUT(req: NextRequest) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  let body: { dia_semana?: number; hora_apertura?: string; hora_cierre?: string; duracion_minutos?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const { dia_semana, hora_apertura, hora_cierre, duracion_minutos } = body;

  if (
    dia_semana === undefined || dia_semana < 0 || dia_semana > 6 ||
    !hora_apertura || !/^\d{2}:\d{2}$/.test(hora_apertura) ||
    !hora_cierre || !/^\d{2}:\d{2}$/.test(hora_cierre) ||
    hora_apertura >= hora_cierre
  ) {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  const { data, error } = await supabase
    .from('horarios')
    .update({
      hora_apertura,
      hora_cierre,
      ...(duracion_minutos ? { duracion_minutos } : {}),
    })
    .eq('dia_semana', dia_semana)
    .select()
    .single();

  if (error) {
    console.error('PUT /api/admin/horarios:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, horario: data });
}
