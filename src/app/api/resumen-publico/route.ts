import { NextResponse } from 'next/server';
import {
  NOMBRES_DIAS,
  aHora,
  aInstanteUTC,
  aMinutos,
  diaSemana,
  fechaCorta,
  instanteEnSantiago,
  leerAhoraSantiago,
  sumarDias,
} from '@/components/reserva/fechas';
import type {
  BloqueResumenPublico,
  EstadoBloquePublico,
  ResumenPublicoResponse,
} from '@/lib/resumen-publico';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

const ANTICIPACION_MINIMA_MINUTOS = 120;
const DIAS_BUSQUEDA_MAX = 14;

interface HorarioFila {
  dia_semana: number;
  hora_apertura: string;
  hora_cierre: string;
  duracion_minutos: number;
}

interface BloqueoFila {
  fecha: string;
  motivo: string | null;
}

interface CitaPublicaFila {
  inicio: string;
  estado: 'confirmada' | 'atendida' | 'cancelada';
}

function cortarHoraHHMM(horaSql: string): string {
  return horaSql.slice(0, 5);
}

/**
 * GET /api/resumen-publico
 *
 * Devuelve horarios de atención, conteos agregados y bloques disponibles/reservados
 * sin exponer ningún dato personal de clientes (RNF03 / Ley 21.719).
 */
export async function GET() {
  try {
    const supabase = createAdminSupabaseClient();
    const ahora = new Date();
    const ahoraCL = leerAhoraSantiago(instanteEnSantiago(ahora));
    const hoy = ahoraCL.fecha;
    const fechaLimite = sumarDias(hoy, DIAS_BUSQUEDA_MAX);

    const [horariosRes, bloqueosRes] = await Promise.all([
      supabase
        .from('horarios')
        .select('dia_semana, hora_apertura, hora_cierre, duracion_minutos'),
      supabase
        .from('bloqueos')
        .select('fecha, motivo')
        .gte('fecha', hoy)
        .lte('fecha', fechaLimite),
    ]);

    if (horariosRes.error) throw horariosRes.error;
    if (bloqueosRes.error) throw bloqueosRes.error;

    const horariosPorDia = new Map<number, HorarioFila>(
      ((horariosRes.data ?? []) as HorarioFila[]).map((h) => [h.dia_semana, h])
    );
    const bloqueosPorFecha = new Map<string, string | null>(
      ((bloqueosRes.data ?? []) as BloqueoFila[]).map((b) => [b.fecha, b.motivo])
    );

    const evaluarDia = (fecha: string) => {
      const horario = horariosPorDia.get(diaSemana(fecha)) ?? null;
      const tieneBloqueo = bloqueosPorFecha.has(fecha);
      const motivoBloqueo = bloqueosPorFecha.get(fecha) ?? null;

      if (tieneBloqueo) {
        return {
          abierto: false,
          horario: null,
          motivoCierre: motivoBloqueo
            ? `Día bloqueado: ${motivoBloqueo}`
            : 'Día bloqueado sin atención',
        };
      }

      if (!horario) {
        const nombreDia = NOMBRES_DIAS[diaSemana(fecha)] ?? 'este día';
        return {
          abierto: false,
          horario: null,
          motivoCierre: `Sin atención los días ${nombreDia}`,
        };
      }

      return { abierto: true, horario, motivoCierre: null };
    };

    const estadoHoyInfo = evaluarDia(hoy);

    let fechaObjetivo = hoy;
    let horarioObjetivo = estadoHoyInfo.horario;

    if (!estadoHoyInfo.abierto) {
      for (let offset = 1; offset <= DIAS_BUSQUEDA_MAX; offset += 1) {
        const candidata = sumarDias(hoy, offset);
        const evalCandidata = evaluarDia(candidata);
        if (evalCandidata.abierto && evalCandidata.horario) {
          fechaObjetivo = candidata;
          horarioObjetivo = evalCandidata.horario;
          break;
        }
      }
    }

    const esHoy = fechaObjetivo === hoy;

    if (!horarioObjetivo) {
      const respuestaVacia: ResumenPublicoResponse = {
        fecha: hoy,
        fechaEtiqueta: fechaCorta(hoy),
        esHoy: true,
        estadoHoy: {
          abierto: false,
          motivoCierre: estadoHoyInfo.motivoCierre,
        },
        horario: null,
        resumen: {
          totalBloques: 0,
          disponibles: 0,
          ocupados: 0,
          atendidas: 0,
          pasados: 0,
        },
        proximaHoraDisponible: null,
        bloques: [],
        actualizadoEn: ahora.toISOString(),
      };

      return NextResponse.json(respuestaVacia, {
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    const inicioDiaUtc = aInstanteUTC(fechaObjetivo, '00:00').toISOString();
    const finDiaUtc = aInstanteUTC(
      sumarDias(fechaObjetivo, 1),
      '00:00'
    ).toISOString();

    // Solo seleccionamos inicio y estado (sin cliente_id ni datos personales).
    const { data: citasData, error: citasError } = await supabase
      .from('citas')
      .select('inicio, estado')
      .gte('inicio', inicioDiaUtc)
      .lt('inicio', finDiaUtc)
      .in('estado', ['confirmada', 'atendida']);

    if (citasError) throw citasError;

    const estadoPorHora = new Map<string, 'ocupado' | 'atendido'>();
    for (const cita of (citasData ?? []) as CitaPublicaFila[]) {
      const [, horaCL] = instanteEnSantiago(new Date(cita.inicio)).split(' ');
      if (!horaCL) continue;
      estadoPorHora.set(
        horaCL,
        cita.estado === 'atendida' ? 'atendido' : 'ocupado'
      );
    }

    const aperturaMin = aMinutos(cortarHoraHHMM(horarioObjetivo.hora_apertura));
    const cierreMin = aMinutos(cortarHoraHHMM(horarioObjetivo.hora_cierre));
    const duracion = horarioObjetivo.duracion_minutos;
    const minPermitidoHoy = ahoraCL.minutos + ANTICIPACION_MINIMA_MINUTOS;

    const bloques: BloqueResumenPublico[] = [];
    const resumen = {
      totalBloques: 0,
      disponibles: 0,
      ocupados: 0,
      atendidas: 0,
      pasados: 0,
    };

    for (
      let min = aperturaMin;
      min + duracion <= cierreMin;
      min += duracion
    ) {
      const hora = aHora(min);
      const estadoCita = estadoPorHora.get(hora);
      let estado: EstadoBloquePublico;

      if (estadoCita === 'atendido') {
        estado = 'atendido';
        resumen.atendidas += 1;
      } else if (estadoCita === 'ocupado') {
        estado = 'ocupado';
        resumen.ocupados += 1;
      } else if (esHoy && min < minPermitidoHoy) {
        estado = 'pasado';
        resumen.pasados += 1;
      } else {
        estado = 'disponible';
        resumen.disponibles += 1;
      }

      resumen.totalBloques += 1;
      bloques.push({ hora, estado });
    }

    const proximaHoraDisponible =
      bloques.find((b) => b.estado === 'disponible')?.hora ?? null;

    const respuesta: ResumenPublicoResponse = {
      fecha: fechaObjetivo,
      fechaEtiqueta: fechaCorta(fechaObjetivo),
      esHoy,
      estadoHoy: {
        abierto: estadoHoyInfo.abierto,
        motivoCierre: estadoHoyInfo.motivoCierre,
      },
      horario: {
        horaApertura: cortarHoraHHMM(horarioObjetivo.hora_apertura),
        horaCierre: cortarHoraHHMM(horarioObjetivo.hora_cierre),
        duracionMinutos: duracion,
      },
      resumen,
      proximaHoraDisponible,
      bloques,
      actualizadoEn: ahora.toISOString(),
    };

    return NextResponse.json(respuesta, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Error en GET /api/resumen-publico:', error);
    return NextResponse.json(
      { error: 'No se pudo cargar la disponibilidad en este momento.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
