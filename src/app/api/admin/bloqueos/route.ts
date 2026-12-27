/**
 * GET  /api/admin/bloqueos          — Lista los bloqueos existentes.
 * POST /api/admin/bloqueos          — Agrega un bloqueo de fecha.
 *
 * POST body: { fecha: "AAAA-MM-DD", motivo?: string }
 *
 * Respuestas POST:
 *   200 { ok: true, bloqueo }
 *   400 { error: "datos inválidos" }
 *   401 { error: "no autorizado" }
 *   409 { error: "fecha ya bloqueada" }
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
    .from('bloqueos')
    .select('*')
    .order('fecha');

  if (error) {
    console.error('GET /api/admin/bloqueos:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ bloqueos: data });
}

export async function POST(req: NextRequest) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  let body: { fecha?: string; motivo?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const { fecha, motivo } = body;

  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  const { data, error } = await supabase
    .from('bloqueos')
    .insert({ fecha, motivo: motivo ?? null })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'fecha ya bloqueada' }, { status: 409 });
    }
    console.error('POST /api/admin/bloqueos:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, bloqueo: data });
}
