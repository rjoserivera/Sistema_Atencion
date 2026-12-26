// Utilidades centralizadas de fechas y zona horaria (America/Santiago).
// Las fechas de calendario se manejan como texto "AAAA-MM-DD" y los instantes
// almacenados en PostgreSQL siempre están en UTC.

export const ZONA_HORARIA = 'America/Santiago';

export const NOMBRES_DIAS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

export const DIAS_CORTOS_LUNES_PRIMERO = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export const NOMBRES_MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export interface MesCalendario {
  anio: number;
  /** 1 a 12 */
  mes: number;
}

export interface AhoraSantiago {
  /** "AAAA-MM-DD" */
  fecha: string;
  /** Minutos desde las 00:00 */
  minutos: number;
}

const formatoSantiago = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA_HORARIA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function extraerPartesSantiago(instante: Date): Record<string, string> {
  return Object.fromEntries(
    formatoSantiago.formatToParts(instante).map((p) => [p.type, p.value]),
  );
}

/** Devuelve "AAAA-MM-DD HH:mm" con la hora de Chile para un instante dado. */
export function instanteEnSantiago(instante: Date): string {
  const partes = extraerPartesSantiago(instante);
  return `${partes.year}-${partes.month}-${partes.day} ${partes.hour}:${partes.minute}`;
}

/** Devuelve "AAAA-MM-DD" en America/Santiago para un instante Date o ISO UTC. */
export function formatearFechaSantiago(instante: Date | string): string {
  const fecha = typeof instante === 'string' ? new Date(instante) : instante;
  const partes = extraerPartesSantiago(fecha);
  return `${partes.year}-${partes.month}-${partes.day}`;
}

/** Devuelve "HH:mm" en America/Santiago para un instante Date o ISO UTC. */
export function formatearHoraSantiago(instante: Date | string): string {
  const fecha = typeof instante === 'string' ? new Date(instante) : instante;
  const partes = extraerPartesSantiago(fecha);
  return `${partes.hour}:${partes.minute}`;
}

/** Devuelve la fecha ("AAAA-MM-DD") y los minutos actuales en America/Santiago. */
export function ahoraEnSantiago(ahora: Date = new Date()): AhoraSantiago {
  return leerAhoraSantiago(instanteEnSantiago(ahora));
}

export function leerAhoraSantiago(texto: string): AhoraSantiago {
  const [fecha, hora] = texto.split(' ');
  return { fecha, minutos: aMinutos(hora) };
}

export function aFechaISO(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function partesFecha(fecha: string): { anio: number; mes: number; dia: number } {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return { anio, mes, dia };
}

/** Valida formato "AAAA-MM-DD" y que la fecha exista realmente en el calendario. */
export function esFechaValidaISO(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const { anio, mes, dia } = partesFecha(fecha);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const verificacion = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    verificacion.getUTCFullYear() === anio &&
    verificacion.getUTCMonth() === mes - 1 &&
    verificacion.getUTCDate() === dia
  );
}

/** Valida formato "HH:MM" (00:00 a 23:59). */
export function esHoraValida(hora: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(hora)) return false;
  const [h, m] = hora.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/** 0 = domingo … 6 = sábado, igual que la columna dia_semana de horarios. */
export function diaSemana(fecha: string): number {
  const { anio, mes, dia } = partesFecha(fecha);
  return new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
}

/** "2026-12-31" + 1 → "2027-01-01" */
export function sumarDias(fecha: string, cantidad: number): string {
  const { anio, mes, dia } = partesFecha(fecha);
  const nueva = new Date(Date.UTC(anio, mes - 1, dia + cantidad));
  return aFechaISO(nueva.getUTCFullYear(), nueva.getUTCMonth() + 1, nueva.getUTCDate());
}

/** Meses de diferencia entre dos fechas "AAAA-MM-DD", sin contar días. */
export function mesesEntre(desde: string, hasta: string): number {
  const a = partesFecha(desde);
  const b = partesFecha(hasta);
  return (b.anio - a.anio) * 12 + (b.mes - a.mes);
}

/**
 * Instante UTC de una fecha y hora de Chile. Corrige el desfase de
 * America/Santiago, incluido el cambio de horario de verano.
 */
export function aInstanteUTC(fecha: string, hora: string): Date {
  const { anio, mes, dia } = partesFecha(fecha);
  const minutos = aMinutos(hora);
  const comoSiFueraUTC = Date.UTC(anio, mes - 1, dia, Math.floor(minutos / 60), minutos % 60);
  let instante = comoSiFueraUTC;
  for (let i = 0; i < 2; i++) {
    const enChile = instanteEnSantiago(new Date(instante));
    const [f, h] = enChile.split(' ');
    const p = partesFecha(f);
    const m = aMinutos(h);
    const leidoComoUTC = Date.UTC(p.anio, p.mes - 1, p.dia, Math.floor(m / 60), m % 60);
    instante += comoSiFueraUTC - leidoComoUTC;
  }
  return new Date(instante);
}

/**
 * Rango [inicioUTC, finUTC) correspondiente al día completo (00:00 a 00:00 del
 * día siguiente) en America/Santiago. Evita perder citas nocturnas al consultar UTC.
 */
export function rangoDiaSantiagoUTC(fecha: string): { inicioUTC: Date; finUTC: Date } {
  return {
    inicioUTC: aInstanteUTC(fecha, '00:00'),
    finUTC: aInstanteUTC(sumarDias(fecha, 1), '00:00'),
  };
}

export function diasDelMes({ anio, mes }: MesCalendario): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

export function sumarMeses({ anio, mes }: MesCalendario, cantidad: number): MesCalendario {
  const indice = anio * 12 + (mes - 1) + cantidad;
  return { anio: Math.floor(indice / 12), mes: (indice % 12) + 1 };
}

/**
 * Semanas del mes, de lunes a domingo. Los huecos antes del día 1 y después
 * del último día quedan como null.
 */
export function semanasDelMes(mesCalendario: MesCalendario): (string | null)[][] {
  const { anio, mes } = mesCalendario;
  const primerDia = aFechaISO(anio, mes, 1);
  const huecosIniciales = (diaSemana(primerDia) + 6) % 7;
  const celdas: (string | null)[] = Array(huecosIniciales).fill(null);

  for (let dia = 1; dia <= diasDelMes(mesCalendario); dia++) {
    celdas.push(aFechaISO(anio, mes, dia));
  }
  while (celdas.length % 7 !== 0) celdas.push(null);

  const semanas: (string | null)[][] = [];
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));
  return semanas;
}

/** "09:30" → 570, también soporta "09:30:00" */
export function aMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

/** 570 → "09:30" */
export function aHora(minutos: number): string {
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
}

/** "2026-12-14" → "lunes 14 de diciembre de 2026" */
export function fechaLarga(fecha: string): string {
  const { anio, mes, dia } = partesFecha(fecha);
  return `${NOMBRES_DIAS[diaSemana(fecha)]} ${dia} de ${NOMBRES_MESES[mes - 1]} de ${anio}`;
}

/** "lunes 14 dic" → "Lunes 14 dic" */
export function conMayusculaInicial(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "2026-12-14" → "Lunes 14 dic" */
export function fechaCorta(fecha: string): string {
  const { mes, dia } = partesFecha(fecha);
  return conMayusculaInicial(
    `${NOMBRES_DIAS[diaSemana(fecha)]} ${dia} ${NOMBRES_MESES[mes - 1].slice(0, 3)}`,
  );
}
