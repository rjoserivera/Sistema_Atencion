/**
 * POST /api/citas
 *
 * Crea una nueva cita en Supabase, creando o reutilizando el cliente.
 *
 * Body JSON:
 *   {
 *     nombre:       string   // 2–100 caracteres
 *     telefono:     string   // 8 dígitos (sin +56 9)
 *     correo:       string   // formato válido
 *     fecha:        string   // "AAAA-MM-DD"
 *     hora:         string   // "HH:MM"
 *     aceptaAvisos: boolean
 *   }
 *
 * Respuestas:
 *   201 { cita: { id, inicio, fin, token_gestion }, cliente: { id } }
 *   400 { error: "datos inválidos", detalle: { campo: mensaje } }
 *   409 { error: "hora ocupada" }   ← doble reserva (índice citas_inicio_activa)
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { aInstanteUTC } from '@/components/reserva/fechas';

// ── Constantes ──────────────────────────────────────────────────────────────

/** Duración de cada bloque en minutos (igual que datos-mock.ts). */
const DURACION_MINUTOS = 30;

/** Anticipación mínima en minutos para reservar (igual que datos-mock.ts). */
const ANTICIPACION_MINIMA_MINUTOS = 120;

// ── Validación ───────────────────────────────────────────────────────────────

interface Body {
  nombre: string;
  telefono: string;
  correo: string;
  fecha: string;
  hora: string;
  aceptaAvisos: boolean;
}

type Errores = Partial<Record<keyof Body, string>>;

function validar(body: Partial<Body>): Errores {
  const e: Errores = {};

  // nombre
  const nombre = (body.nombre ?? '').trim();
  if (!nombre) e.nombre = 'Escribe tu nombre.';
  else if (nombre.length < 2) e.nombre = 'El nombre es muy corto.';
  else if (nombre.length > 100) e.nombre = 'El nombre es demasiado largo.';

  // telefono: exactamente 8 dígitos
  const tel = (body.telefono ?? '').replace(/\s/g, '');
  if (!tel) e.telefono = 'Escribe tu número de celular.';
  else if (!/^\d{8}$/.test(tel)) e.telefono = 'Deben ser 8 dígitos después de +56 9.';

  // correo
  const correo = (body.correo ?? '').trim();
  if (!correo) e.correo = 'Escribe tu correo.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) e.correo = 'Revisa el formato del correo.';

  // fecha
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.fecha ?? '')) e.fecha = 'Fecha inválida.';

  // hora
  if (!/^\d{2}:\d{2}$/.test(body.hora ?? '')) e.hora = 'Hora inválida.';

  // aceptaAvisos: solo verificamos que sea boolean si viene
  if (body.aceptaAvisos !== undefined && typeof body.aceptaAvisos !== 'boolean') {
    e.aceptaAvisos = 'Valor inválido.';
  }

  return e;
}

/** Convierte minutos a "HH:MM". */
function minutosAHora(m: number): string {
  return `${Math.floor(m / 60).toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}`;
}

/** Convierte "HH:MM" a minutos. */
function horaAMinutos(h: string): number {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + mm;
}

// ── Handler ───────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // ── 1. Parsear y validar el body ───────────────────────────────────────────
  let body: Partial<Body>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos', detalle: {} }, { status: 400 });
  }

  const errores = validar(body);
  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ error: 'datos inválidos', detalle: errores }, { status: 400 });
  }

  // Desde aquí sabemos que los campos están completos y bien formados.
  const { nombre, telefono, correo, fecha, hora, aceptaAvisos = false } = body as Body;

  try {
    const supabase = createAdminSupabaseClient();

    // ── 2. Verificar que el bloque sigue siendo reservable ─────────────────
    // (re-validación en el servidor; la pantalla ya lo chequeó pero pueden
    // pasar varios segundos entre que el usuario abrió M02 y envió el form)
    const inicioUTC = aInstanteUTC(fecha, hora);
    const finUTC = new Date(inicioUTC.getTime() + DURACION_MINUTOS * 60_000);

    // Anticipación mínima
    const ahoraMs = Date.now();
    if (inicioUTC.getTime() - ahoraMs < ANTICIPACION_MINIMA_MINUTOS * 60_000) {
      return NextResponse.json(
        { error: 'datos inválidos', detalle: { hora: 'Esa hora ya no está disponible.' } },
        { status: 400 },
      );
    }

    // ── 3. Crear o reutilizar el cliente ───────────────────────────────────
    // Buscamos por teléfono (identificador principal para WhatsApp).
    const telCompleto = `+569${telefono.replace(/\s/g, '')}`;

    const { data: clienteExistente } = await supabase
      .from('clientes')
      .select('id')
      .eq('telefono', telCompleto)
      .maybeSingle();

    let clienteId: string;

    if (clienteExistente) {
      // Actualiza nombre/correo/avisos por si cambiaron.
      await supabase
        .from('clientes')
        .update({ nombre: nombre.trim(), correo: correo.trim(), acepta_avisos: aceptaAvisos })
        .eq('id', clienteExistente.id);
      clienteId = clienteExistente.id;
    } else {
      const { data: nuevoCliente, error: errCliente } = await supabase
        .from('clientes')
        .insert({
          nombre: nombre.trim(),
          telefono: telCompleto,
          correo: correo.trim().toLowerCase(),
          acepta_avisos: aceptaAvisos,
        })
        .select('id')
        .single();

      if (errCliente) throw errCliente;
      clienteId = nuevoCliente.id;
    }

    // ── 4. Insertar la cita ────────────────────────────────────────────────
    const { data: cita, error: errCita } = await supabase
      .from('citas')
      .insert({
        cliente_id: clienteId,
        inicio: inicioUTC.toISOString(),
        fin: finUTC.toISOString(),
        estado: 'confirmada',
      })
      .select('id, inicio, fin, token_gestion')
      .single();

    // ── 5. Control de doble reserva (código 23505) ─────────────────────────
    // El índice citas_inicio_activa impide dos citas en el mismo instante UTC.
    if (errCita) {
      const esDuplicado =
        (errCita as { code?: string }).code === '23505' ||
        errCita.message?.includes('citas_inicio_activa');

      if (esDuplicado) {
        return NextResponse.json({ error: 'hora ocupada' }, { status: 409 });
      }
      throw errCita;
    }

    // ── 6. Responder con los datos necesarios para M03 ─────────────────────
    return NextResponse.json(
      {
        cita: {
          id: cita.id,
          inicio: cita.inicio,
          fin: cita.fin,
          horaInicio: hora,
          horaFin: minutosAHora(horaAMinutos(hora) + DURACION_MINUTOS),
          token_gestion: cita.token_gestion,
          fecha,
        },
        cliente: { id: clienteId },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/citas]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
