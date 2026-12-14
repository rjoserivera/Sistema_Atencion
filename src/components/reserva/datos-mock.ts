// Datos ficticios para diseñar M01 sin base de datos.
// Se reemplazan por GET /api/disponibilidad en la rama de la API.

import type { Bloqueo, Horario } from '@/types';
import { aHora, aMinutos, diaSemana, sumarDias } from './fechas';

/** RN03: anticipación mínima para reservar (a confirmar). */
export const ANTICIPACION_MINIMA_MINUTOS = 120;

/** RN01: duración de cada cita. */
export const DURACION_CITA_MINUTOS = 30;

/** Días hacia adelante en que se busca la próxima hora libre. */
const DIAS_BUSQUEDA_PROXIMA_HORA = 60;

/** Igual que supabase/seed.sql: lunes a viernes, 09:00 a 18:00, bloques de 30 min. */
export const HORARIOS_MOCK: Horario[] = [1, 2, 3, 4, 5].map((dia) => ({
  id: `horario-${dia}`,
  dia_semana: dia,
  hora_apertura: '09:00',
  hora_cierre: '18:00',
  duracion_minutos: 30,
}));

export const BLOQUEOS_MOCK: Bloqueo[] = [
  { id: 'bloqueo-1', fecha: '2026-12-25', motivo: 'Navidad' },
  { id: 'bloqueo-2', fecha: '2027-01-01', motivo: 'Año Nuevo' },
];

export type EstadoBloque = 'disponible' | 'ocupado';

export interface BloqueHorario {
  /** "HH:mm" en hora de Chile */
  hora: string;
  estado: EstadoBloque;
}

function horarioDelDia(fecha: string): Horario | undefined {
  return HORARIOS_MOCK.find((h) => h.dia_semana === diaSemana(fecha));
}

/** Un día se puede elegir si no es pasado, hay horario y no está bloqueado. */
export function esDiaReservable(fecha: string, hoy: string): boolean {
  if (fecha < hoy) return false;
  if (BLOQUEOS_MOCK.some((b) => b.fecha === fecha)) return false;
  return horarioDelDia(fecha) !== undefined;
}

/** Marca algunos bloques como ocupados, siempre los mismos para una fecha. */
function estaOcupadoMock(fecha: string, hora: string): boolean {
  let suma = 0;
  for (const caracter of fecha + hora) suma = (suma * 31 + caracter.charCodeAt(0)) % 997;
  return suma % 5 === 0;
}

/**
 * Bloques del día. Oculta los que ya pasaron o no cumplen la anticipación
 * mínima (RN02 y RN03) y marca algunos como ocupados.
 */
export function bloquesDelDia(
  fecha: string,
  ahora: { fecha: string; minutos: number },
): BloqueHorario[] {
  const horario = horarioDelDia(fecha);
  if (!horario || !esDiaReservable(fecha, ahora.fecha)) return [];

  const desde = aMinutos(horario.hora_apertura);
  const hasta = aMinutos(horario.hora_cierre);
  const limiteHoy = ahora.minutos + ANTICIPACION_MINIMA_MINUTOS;
  const bloques: BloqueHorario[] = [];

  for (let inicio = desde; inicio + horario.duracion_minutos <= hasta; inicio += horario.duracion_minutos) {
    if (fecha === ahora.fecha && inicio < limiteHoy) continue;
    const hora = aHora(inicio);
    bloques.push({ hora, estado: estaOcupadoMock(fecha, hora) ? 'ocupado' : 'disponible' });
  }
  return bloques;
}

/** true si el día tiene al menos una hora libre. */
export function tieneHorasLibres(fecha: string, ahora: { fecha: string; minutos: number }): boolean {
  return bloquesDelDia(fecha, ahora).some((b) => b.estado === 'disponible');
}

/** Primera fecha y hora libres desde hoy, o null si no hay en los próximos días. */
export function proximaHoraLibre(ahora: {
  fecha: string;
  minutos: number;
}): { fecha: string; hora: string } | null {
  for (let i = 0; i < DIAS_BUSQUEDA_PROXIMA_HORA; i++) {
    const fecha = sumarDias(ahora.fecha, i);
    const libre = bloquesDelDia(fecha, ahora).find((b) => b.estado === 'disponible');
    if (libre) return { fecha, hora: libre.hora };
  }
  return null;
}
