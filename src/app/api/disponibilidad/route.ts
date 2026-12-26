/**
 * GET /api/disponibilidad?fecha=AAAA-MM-DD
 *
 * Devuelve los bloques horarios del día indicado con su estado (libre u ocupado).
 * Reglas aplicadas:
 *   - RNF11: fechas y rangos calculados en America/Santiago y consultados en UTC.
 *   - RN01: bloques de duracion_minutos (por defecto 30 min) entre apertura y cierre.
 *   - RN02: excluye días pasados y horas pasadas.
 *   - RN03: respeta anticipación mínima de 120 minutos en el día actual.
 *   - Excluye días bloqueados (feriados, vacaciones) y citas activas (estado <> 'cancelada').
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  aHora,
  ahoraEnSantiago,
  aInstanteUTC,
  aMinutos,
  diaSemana,
  esFechaValidaISO,
  rangoDiaSantiagoUTC,
} from '@/lib/fechas';

/** RN03: minutos de anticipación mínima para reservar. */
const ANTICIPACION_MINIMA_MINUTOS = 120;

export async function GET(req: NextRequest) {
  const fecha = req.nextUrl.searchParams.get('fecha') ?? '';
  if (!esFechaValidaISO(fecha)) {
    return NextResponse.json({ error: 'fecha inválida' }, { status: 400 });
  }

  try {
    const supabase = createAdminSupabaseClient();
    const dia = diaSemana(fecha);

    // 1. Buscar horario configurado para el día de la semana (0=domingo .. 6=sábado)
    const { data: horario, error: errHorario } = await supabase
      .from('horarios')
      .select('hora_apertura, hora_cierre, duracion_minutos')
      .eq('dia_semana', dia)
      .maybeSingle();

    if (errHorario) throw errHorario;
    if (!horario) {
      return NextResponse.json({ error: 'sin horario' }, { status: 404 });
    }

    // 2. Verificar si el día está bloqueado (feriados / vacaciones)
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

    // 3. Consultar citas activas (estado <> 'cancelada') dentro del día en America/Santiago
    const { inicioUTC, finUTC } = rangoDiaSantiagoUTC(fecha);
    const { data: citas, error: errCitas } = await supabase
      .from('citas')
      .select('inicio, fin')
      .lt('inicio', finUTC.toISOString())
      .gt('fin', inicioUTC.toISOString())
      .neq('estado', 'cancelada');

    if (errCitas) throw errCitas;

    const rangosOcupados = (citas ?? []).map((c) => ({
      inicioMs: new Date(c.inicio).getTime(),
      finMs: new Date(c.fin).getTime(),
    }));

    // 4. Evaluar fecha pasada (RN02) y anticipación mínima de hoy (RN03)
    const { fecha: hoy, minutos: minutosAhora } = ahoraEnSantiago();
    const esPasado = fecha < hoy;
    const esHoy = fecha === hoy;
    const limiteMinutos = esHoy ? minutosAhora + ANTICIPACION_MINIMA_MINUTOS : 0;

    // 5. Generar bloques de duración configurada (RN01: 30 minutos)
    const apertura = aMinutos(horario.hora_apertura);
    const cierre = aMinutos(horario.hora_cierre);
    const duracion: number = horario.duracion_minutos;

    const bloques: { hora: string; estado: 'libre' | 'ocupado' }[] = [];

    for (let m = apertura; m + duracion <= cierre; m += duracion) {
      const hora = aHora(m);
      let estado: 'libre' | 'ocupado' = 'libre';

      if (esPasado || (esHoy && m < limiteMinutos)) {
        estado = 'ocupado';
      } else {
        const inicioBloqueMs = aInstanteUTC(fecha, hora).getTime();
        const finBloqueMs = inicioBloqueMs + duracion * 60_000;
        const hayTraslape = rangosOcupados.some(
          (r) => r.inicioMs < finBloqueMs && r.finMs > inicioBloqueMs,
        );
        if (hayTraslape) {
          estado = 'ocupado';
        }
      }

      bloques.push({ hora, estado });
    }

    return NextResponse.json({ fecha, bloques });
  } catch (err) {
    console.error('[GET /api/disponibilidad]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
