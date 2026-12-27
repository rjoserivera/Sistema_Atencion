/**
 * DELETE /api/citas/[token]  — Cancela la cita identificada por token_gestion.
 * PATCH  /api/citas/[token]  — Reagenda la cita a una nueva fecha/hora.
 *
 * Regla RN07: el cliente puede cancelar o reagendar hasta 2 horas antes.
 * Regla RN04: una cita cancelada libera su bloque.
 *
 * DELETE — no requiere body.
 * Respuestas:
 *   200 { ok: true }
 *   404 { error: "cita no encontrada" }
 *   409 { error: "plazo vencido" }   ← quedan menos de 2 h
 *   500 { error: "error interno" }
 *
 * PATCH — body: { fecha: "AAAA-MM-DD", hora: "HH:MM" }
 * Respuestas:
 *   200 { ok: true, cita: { id, inicio, fin } }
 *   400 { error: "datos inválidos" }
 *   404 { error: "cita no encontrada" }
 *   409 { error: "plazo vencido" | "hora ocupada" | "bloque no disponible" }
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { aInstanteUTC, ZONA_HORARIA, NOMBRES_DIAS, NOMBRES_MESES } from '@/components/reserva/fechas';

const ZONA = ZONA_HORARIA;
const ANTICIPACION_MS = 2 * 60 * 60 * 1000; // 2 horas en ms
const DURACION_MINUTOS = 30;

function ahoraSantiago(): Date {
  return new Date(
    new Date().toLocaleString('en-US', { timeZone: ZONA })
  );
}

type Params = { params: Promise<{ token: string }> };

// ── GET ───────────────────────────────────────────────────────────────────────

export async function GET(_req: NextRequest, { params }: Params) {
  const { token } = await params;
  const supabase = createAdminSupabaseClient();

  const { data: cita, error } = await supabase
    .from('citas')
    .select('id, inicio, fin, estado, token_gestion, clientes(nombre)')
    .eq('token_gestion', token)
    .maybeSingle();

  if (error) {
    console.error('GET /api/citas/[token]:', error);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
  if (!cita) {
    return NextResponse.json({ error: 'cita no encontrada' }, { status: 404 });
  }

  const inicio = new Date(cita.inicio);
  const diaSemana = NOMBRES_DIAS[inicio.getUTCDay()];
  const dia = inicio.toLocaleString('es-CL', { timeZone: ZONA, day: 'numeric' });
  const mes = NOMBRES_MESES[Number(dia) - 1] ?? inicio.toLocaleString('es-CL', { timeZone: ZONA, month: 'long' });
  const mesReal = inicio.toLocaleString('es-CL', { timeZone: ZONA, month: 'long' });
  const anio = inicio.toLocaleString('es-CL', { timeZone: ZONA, year: 'numeric' });
  const diaNum = inicio.toLocaleString('es-CL', { timeZone: ZONA, day: 'numeric' });
  const mesNum = inicio.toLocaleString('es-CL', { timeZone: ZONA, month: 'long' });
  const hora = inicio.toLocaleString('es-CL', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hour12: false });
  const fechaFormateada = `${diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1)} ${diaNum} de ${mesNum} de ${anio}`;

  const cliente = Array.isArray(cita.clientes) ? cita.clientes[0] : cita.clientes;

  return NextResponse.json({
    cita: {
      id: cita.id,
      token: cita.token_gestion,
      estado: cita.estado,
      nombre: (cliente as { nombre: string } | null)?.nombre ?? 'Cliente',
      fecha: fechaFormateada,
      hora,
      inicio: cita.inicio,
      fin: cita.fin,
    },
  });
}

// ── DELETE ────────────────────────────────────────────────────────────────────

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { token } = await params;
  const supabase = createAdminSupabaseClient();

  const { data: cita, error: errBuscar } = await supabase
    .from('citas')
    .select('id, inicio, estado')
    .eq('token_gestion', token)
    .eq('estado', 'confirmada')
    .maybeSingle();

  if (errBuscar) {
    console.error('DELETE /api/citas/[token]:', errBuscar);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
  if (!cita) {
    return NextResponse.json({ error: 'cita no encontrada' }, { status: 404 });
  }

  const inicioCita = new Date(cita.inicio);
  if (inicioCita.getTime() - Date.now() < ANTICIPACION_MS) {
    return NextResponse.json({ error: 'plazo vencido' }, { status: 409 });
  }

  const { error: errCancelar } = await supabase
    .from('citas')
    .update({
      estado: 'cancelada',
      cancelada_en: new Date().toISOString(),
    })
    .eq('id', cita.id);

  if (errCancelar) {
    console.error('DELETE /api/citas/[token] update:', errCancelar);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// ── PATCH ─────────────────────────────────────────────────────────────────────

export async function PATCH(req: NextRequest, { params }: Params) {
  const { token } = await params;

  let body: { fecha?: string; hora?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const { fecha, hora } = body;
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !hora || !/^\d{2}:\d{2}$/.test(hora)) {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();

  const { data: cita, error: errBuscar } = await supabase
    .from('citas')
    .select('id, inicio, estado')
    .eq('token_gestion', token)
    .eq('estado', 'confirmada')
    .maybeSingle();

  if (errBuscar) {
    console.error('PATCH /api/citas/[token]:', errBuscar);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
  if (!cita) {
    return NextResponse.json({ error: 'cita no encontrada' }, { status: 404 });
  }

  const inicioCita = new Date(cita.inicio);
  if (inicioCita.getTime() - Date.now() < ANTICIPACION_MS) {
    return NextResponse.json({ error: 'plazo vencido' }, { status: 409 });
  }

  // Verificar disponibilidad del nuevo bloque
  const disponibilidadRes = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL ? process.env.NEXTAUTH_URL ?? 'http://localhost:3000' : 'http://localhost:3000'}/api/disponibilidad?fecha=${fecha}`,
    { signal: AbortSignal.timeout(5000) }
  );

  if (!disponibilidadRes.ok) {
    return NextResponse.json({ error: 'bloque no disponible' }, { status: 409 });
  }

  const disponibilidad = await disponibilidadRes.json() as { bloques: { hora: string; estado: string }[] };
  const bloque = disponibilidad.bloques?.find((b) => b.hora === hora);

  if (!bloque || bloque.estado !== 'libre') {
    return NextResponse.json({ error: 'hora ocupada' }, { status: 409 });
  }

  const nuevoInicio = aInstanteUTC(fecha, hora);
  const nuevoFin = new Date(nuevoInicio.getTime() + DURACION_MINUTOS * 60 * 1000);

  const { data: citaActualizada, error: errUpdate } = await supabase
    .from('citas')
    .update({
      inicio: nuevoInicio.toISOString(),
      fin: nuevoFin.toISOString(),
    })
    .eq('id', cita.id)
    .select('id, inicio, fin')
    .single();

  if (errUpdate) {
    if (errUpdate.code === '23505') {
      return NextResponse.json({ error: 'hora ocupada' }, { status: 409 });
    }
    console.error('PATCH /api/citas/[token] update:', errUpdate);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, cita: citaActualizada });
}
