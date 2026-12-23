/**
 * DELETE /api/admin/bloqueos/[fecha]  — Elimina el bloqueo de una fecha.
 *
 * Respuestas:
 *   200 { ok: true }
 *   401 { error: "no autorizado" }
 *   404 { error: "bloqueo no encontrado" }
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';

type Params = { params: Promise<{ fecha: string }> };

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  const { fecha } = await params;

  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  const { error, count } = await supabase
    .from('bloqueos')
    .delete({ count: 'exact' })
    .eq('fecha', fecha);

  if (error) {
    console.error('DELETE /api/admin/bloqueos/[fecha]:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  if (count === 0) {
    return NextResponse.json({ error: 'bloqueo no encontrado' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
