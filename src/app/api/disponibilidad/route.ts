/**
 * GET /api/disponibilidad?fecha=AAAA-MM-DD
 *
 * Devuelve los bloques horarios del día indicado con su estado (libre u ocupado).
 * Aplica las mismas reglas que datos-mock.ts pero con datos reales de Supabase:
 *   - Solo días de semana con horario configurado.
 *   - Excluye días bloqueados (feriados, vacaciones).
 *   - Excluye bloques que ya tienen cita confirmada o atendida.
 *   - En el día de hoy excluye bloques que ya pasaron o están a menos de 2 horas.
 *
 * Respuestas:
 *   200 { fecha, bloques: [{ hora, estado }] }
 *   400 { error: "fecha inválida" }                 ← formato incorrecto
 *   404 { error: "sin horario" }                    ← día sin atención (ej. sábado)
 *   409 { error: "día bloqueado", motivo? }         ← feriado o bloqueo
 *   500 { error: "error interno" }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { ZONA_HORARIA } from '@/components/reserva/fechas';

/** Minutos de anticipación mínima para reservar (igual que datos-mock.ts). */
const ANTICIPACION_MINIMA_MINUTOS = 120;

/** Convierte "HH:MM:SS" o "HH:MM" a minutos desde las 00:00. */
function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

/** Convierte minutos desde 00:00 a "HH:MM". */
function minutosAHora(minutos: number): string {
  const h = Math.floor(minutos / 60).toString().padStart(2, '0');
  const m = (minutos % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

/** Devuelve el día de semana de una fecha "AAAA-MM-DD" como número 0-6 (0=domingo). */
function diaSemana(fecha: string): number {
  // Parsear como fecha local para evitar desfase de zona horaria.
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia).getDay();
}

/** Devuelve la fecha y hora actual en la zona de Chile como { fecha, minutos }. */
function ahoraSantiago(): { fecha: string; minutos: number } {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(ahora);

  const get = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? '0';
  const fecha = `${get('year')}-${get('month')}-${get('day')}`;
  const minutos = Number(get('hour')) * 60 + Number(get('minute'));
  return { fecha, minutos };
}

export async function GET(req: NextRequest) {
  // ── 1. Leer y validar el parámetro fecha ──────────────────────────────────
  const fecha = req.nextUrl.searchParams.get('fecha') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return NextResponse.json({ error: 'fecha inválida' }, { status: 400 });
  }

  try {
    const supabase = createAdminSupabaseClient();
    const dia = diaSemana(fecha);

    // ── 2. Buscar el horario del día de semana ─────────────────────────────
    const { data: horario, error: errHorario } = await supabase
      .from('horarios')
      .select('hora_apertura, hora_cierre, duracion_minutos')
      .eq('dia_semana', dia)
      .maybeSingle();

    if (errHorario) throw errHorario;
    if (!horario) {
      return NextResponse.json({ error: 'sin horario' }, { status: 404 });
    }

    // ── 3. Verificar si el día está bloqueado ──────────────────────────────
    const { data: bloqueo, error: errBloqueo } = await supabase
      .from('bloqueos')
      .select('motivo')
      .eq('fecha', fecha)
      .maybeSingle();

    if (errBloqueo) throw errBloqueo;
    if (bloqueo) {
      return NextResponse.json(
        { error: 'día bloqueado', motivo: bloqueo.motivo ?? undefined },
        { status: 409 },
      );
    }

    // ── 4. Obtener citas confirmadas/atendidas del día ─────────────────────
    // inicio está en UTC; comparamos el rango del día completo en UTC
    const { data: citas, error: errCitas } = await supabase
      .from('citas')
      .select('inicio')
      .gte('inicio', `${fecha}T00:00:00+00:00`)
      .lt('inicio', `${fecha}T23:59:59+00:00`)
      .in('estado', ['confirmada', 'atendida']);

    if (errCitas) throw errCitas;

    // Extraer las horas ocupadas en formato "HH:MM" (hora de Santiago)
    const horasOcupadas = new Set(
      (citas ?? []).map((c) => {
        const partes = new Intl.DateTimeFormat('en-CA', {
          timeZone: ZONA_HORARIA,
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        }).formatToParts(new Date(c.inicio));
        const get = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? '0';
        return `${get('hour')}:${get('minute')}`;
      }),
    );

    // ── 5. Calcular límite de anticipación si es hoy ───────────────────────
    const { fecha: hoy, minutos: minutosAhora } = ahoraSantiago();
    const esHoy = fecha === hoy;
    const limiteMinutos = esHoy ? minutosAhora + ANTICIPACION_MINIMA_MINUTOS : 0;

    // ── 6. Generar bloques ─────────────────────────────────────────────────
    const apertura = horaAMinutos(horario.hora_apertura);
    const cierre = horaAMinutos(horario.hora_cierre);
    const duracion: number = horario.duracion_minutos;

    const bloques: { hora: string; estado: 'libre' | 'ocupado' }[] = [];

    for (let m = apertura; m < cierre; m += duracion) {
      const hora = minutosAHora(m);
      let estado: 'libre' | 'ocupado' = 'libre';

      if (esHoy && m < limiteMinutos) {
        estado = 'ocupado'; // ya pasó o está dentro de la ventana mínima
      } else if (horasOcupadas.has(hora)) {
        estado = 'ocupado'; // tiene cita
      }

      bloques.push({ hora, estado });
    }

    return NextResponse.json({ fecha, bloques });
  } catch (err) {
    console.error('[GET /api/disponibilidad]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
