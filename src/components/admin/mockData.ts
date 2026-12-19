import type { Cita, Cliente, EstadoCita, Notificacion } from '@/types';

/**
 * Representa una cita enriquecida con los datos del cliente y sus avisos
 * asociados para renderizar en el panel administrativo (M06).
 */
export interface CitaPanelItem extends Cita {
  cliente: Pick<
    Cliente,
    'id' | 'nombre' | 'telefono' | 'correo' | 'acepta_avisos'
  >;
  notificaciones: Notificacion[];
}

/**
 * Conteo resumido de citas para un día determinado.
 */
export interface ResumenDiario {
  total: number;
  confirmadas: number;
  atendidas: number;
  canceladas: number;
}

export const ZONA_HORARIA_CHILE = 'America/Santiago';

/** Fecha fija de referencia para los datos ficticios del Nivel 3 (YYYY-MM-DD en Chile). */
export const FECHA_PANEL_MOCK = '2026-12-16';
export const FECHA_MANANA_MOCK = '2026-12-17';
export const FECHA_PANEL_LABEL = 'Miércoles 16 de diciembre, 2026';

export type FiltroFecha = 'hoy' | 'manana' | 'todas' | 'personalizada';
export type FiltroEstado = 'todas' | EstadoCita;

export interface FiltrosPanel {
  fecha: FiltroFecha;
  fechaPersonalizada: string;
  estado: FiltroEstado;
  busqueda: string;
}

/**
 * Extrae la fecha local (YYYY-MM-DD) en zona horaria de Chile a partir de un ISO UTC.
 */
export function obtenerFechaChileISO(isoUtc: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_CHILE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(isoUtc));
}

/**
 * Formatea la hora local en Chile (HH:mm) a partir de un timestamp ISO UTC.
 */
export function formatearHoraChile(isoUtc: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(isoUtc));
}

/**
 * Formatea un rango horario (ej. "09:00 – 09:30") en hora de Chile.
 */
export function formatearRangoHoraChile(inicioUtc: string, finUtc: string): string {
  return `${formatearHoraChile(inicioUtc)} – ${formatearHoraChile(finUtc)}`;
}

/**
 * Formatea una fecha corta legible en hora de Chile (ej. "16 dic").
 */
export function formatearFechaCortaChile(isoUtc: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    day: 'numeric',
    month: 'short',
  }).format(new Date(isoUtc));
}

/**
 * Filtra y ordena cronológicamente las citas correspondientes a una fecha en Chile.
 */
export function obtenerCitasDelDia(
  citas: readonly CitaPanelItem[],
  fechaChileISO: string
): CitaPanelItem[] {
  return citas
    .filter((cita) => obtenerFechaChileISO(cita.inicio) === fechaChileISO)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizarTelefono(valor: string): string {
  return valor.replace(/[\s\-()]/g, '').toLowerCase();
}

/**
 * Resuelve la fecha YYYY-MM-DD en Chile según el preset de filtro seleccionado,
 * o null cuando se muestran todas las fechas.
 */
export function resolverFechaFiltro(
  filtroFecha: FiltroFecha,
  fechaPersonalizada: string
): string | null {
  switch (filtroFecha) {
    case 'hoy':
      return FECHA_PANEL_MOCK;
    case 'manana':
      return FECHA_MANANA_MOCK;
    case 'personalizada':
      return fechaPersonalizada || FECHA_PANEL_MOCK;
    case 'todas':
      return null;
  }
}

export const BLOQUES_HORARIOS_MOCK = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
] as const;

/**
 * Convierte una fecha (YYYY-MM-DD) y hora (HH:mm) en America/Santiago a un rango UTC de 30 minutos (RN01).
 */
export function construirRangoUtcDesdeChile(
  fechaISO: string,
  horaHHmm: string
): { inicio: string; fin: string } {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const [hora, minuto] = horaHHmm.split(':').map(Number);
  const utcSupuesto = Date.UTC(anio, mes - 1, dia, hora, minuto, 0);

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_CHILE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(utcSupuesto));

  const obtenerParte = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((p) => p.type === tipo)?.value ?? 0);

  const chileComoUtc = Date.UTC(
    obtenerParte('year'),
    obtenerParte('month') - 1,
    obtenerParte('day'),
    obtenerParte('hour') % 24,
    obtenerParte('minute'),
    0
  );

  const inicioMs = utcSupuesto + (utcSupuesto - chileComoUtc);
  const finMs = inicioMs + 30 * 60 * 1000;

  return {
    inicio: new Date(inicioMs).toISOString(),
    fin: new Date(finMs).toISOString(),
  };
}

/**
 * Formatea una fecha YYYY-MM-DD en etiqueta legible en español de Chile.
 */
export function formatearFechaLargaISO(fechaISO: string): string {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  if (!anio || !mes || !dia) return fechaISO;
  const fechaUtcMediodia = new Date(Date.UTC(anio, mes - 1, dia, 15, 0, 0));
  const texto = new Intl.DateTimeFormat('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fechaUtcMediodia);

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Aplica los filtros visuales de fecha, estado y búsqueda (nombre o teléfono)
 * manteniendo el orden cronológico ascendente.
 */
export function filtrarCitasPanel(
  citas: readonly CitaPanelItem[],
  filtros: FiltrosPanel
): CitaPanelItem[] {
  const fechaObjetivo = resolverFechaFiltro(
    filtros.fecha,
    filtros.fechaPersonalizada
  );
  const textoBusqueda = normalizarTexto(filtros.busqueda);
  const telefonoBusqueda = normalizarTelefono(filtros.busqueda);

  return citas
    .filter((cita) => {
      if (fechaObjetivo && obtenerFechaChileISO(cita.inicio) !== fechaObjetivo) {
        return false;
      }

      if (filtros.estado !== 'todas' && cita.estado !== filtros.estado) {
        return false;
      }

      if (textoBusqueda) {
        const coincideNombre = normalizarTexto(cita.cliente.nombre).includes(
          textoBusqueda
        );
        const coincideTelefono =
          telefonoBusqueda.length > 0 &&
          normalizarTelefono(cita.cliente.telefono).includes(telefonoBusqueda);

        if (!coincideNombre && !coincideTelefono) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

/**
 * Calcula los totales del día por estado de cita a partir de una lista.
 */
export function calcularResumenDelDia(
  citas: readonly CitaPanelItem[],
  fechaChileISO: string
): ResumenDiario {
  const conteos: Record<EstadoCita, number> = {
    confirmada: 0,
    atendida: 0,
    cancelada: 0,
  };

  let total = 0;

  for (const cita of citas) {
    if (obtenerFechaChileISO(cita.inicio) !== fechaChileISO) continue;
    total += 1;
    conteos[cita.estado] += 1;
  }

  return {
    total,
    confirmadas: conteos.confirmada,
    atendidas: conteos.atendida,
    canceladas: conteos.cancelada,
  };
}

/**
 * Datos ficticios de respaldo mientras se conectan las APIs (Niveles 4-6).
 * Las marcas de tiempo se almacenan en UTC (en diciembre Chile está en UTC-3).
 */
export const CITAS_MOCK: CitaPanelItem[] = [
  {
    id: 'cita-001',
    cliente_id: 'cli-001',
    inicio: '2026-12-16T12:00:00Z', // 09:00 CL
    fin: '2026-12-16T12:30:00Z',
    estado: 'atendida',
    token_gestion: 'tok-demo-001',
    creada_en: '2026-12-14T15:10:00Z',
    cliente: {
      id: 'cli-001',
      nombre: 'Camila Rojas',
      telefono: '+56 9 8123 4567',
      correo: 'camila.rojas@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-001',
        cita_id: 'cita-001',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-14T15:10:05Z',
      },
      {
        id: 'not-002',
        cita_id: 'cita-001',
        tipo: 'recordatorio_24h',
        canal: 'whatsapp',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-15T12:00:10Z',
      },
      {
        id: 'not-003',
        cita_id: 'cita-001',
        tipo: 'recordatorio_2h',
        canal: 'whatsapp',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-16T10:00:12Z',
      },
    ],
  },
  {
    id: 'cita-002',
    cliente_id: 'cli-002',
    inicio: '2026-12-16T13:00:00Z', // 10:00 CL
    fin: '2026-12-16T13:30:00Z',
    estado: 'confirmada',
    token_gestion: 'tok-demo-002',
    creada_en: '2026-12-15T11:20:00Z',
    cliente: {
      id: 'cli-002',
      nombre: 'Ana Pérez',
      telefono: '+56 9 9456 7812',
      correo: 'ana.perez@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-004',
        cita_id: 'cita-002',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-15T11:20:06Z',
      },
      {
        id: 'not-005',
        cita_id: 'cita-002',
        tipo: 'recordatorio_24h',
        canal: 'whatsapp',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-15T13:00:08Z',
      },
      {
        id: 'not-006',
        cita_id: 'cita-002',
        tipo: 'recordatorio_2h',
        canal: 'whatsapp',
        estado: 'pendiente',
        detalle_error: null,
        enviada_en: null,
      },
    ],
  },
  {
    id: 'cita-003',
    cliente_id: 'cli-003',
    inicio: '2026-12-16T13:30:00Z', // 10:30 CL
    fin: '2026-12-16T14:00:00Z',
    estado: 'confirmada',
    token_gestion: 'tok-demo-003',
    creada_en: '2026-12-15T18:05:00Z',
    cliente: {
      id: 'cli-003',
      nombre: 'Luis Soto',
      telefono: '+56 9 7234 9081',
      correo: 'luis.soto@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-007',
        cita_id: 'cita-003',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-15T18:05:04Z',
      },
      {
        id: 'not-008',
        cita_id: 'cita-003',
        tipo: 'recordatorio_2h',
        canal: 'whatsapp',
        estado: 'fallido',
        detalle_error: 'Número sin sesión de WhatsApp Sandbox activa',
        enviada_en: null,
      },
    ],
  },
  {
    id: 'cita-004',
    cliente_id: 'cli-004',
    inicio: '2026-12-16T14:30:00Z', // 11:30 CL
    fin: '2026-12-16T15:00:00Z',
    estado: 'cancelada',
    token_gestion: 'tok-demo-004',
    creada_en: '2026-12-14T20:00:00Z',
    cliente: {
      id: 'cli-004',
      nombre: 'Valentina Muñoz',
      telefono: '+56 9 6345 1120',
      correo: 'valentina.m@ejemplo.cl',
      acepta_avisos: false,
    },
    notificaciones: [],
  },
  {
    id: 'cita-005',
    cliente_id: 'cli-005',
    inicio: '2026-12-16T18:00:00Z', // 15:00 CL
    fin: '2026-12-16T18:30:00Z',
    estado: 'confirmada',
    token_gestion: 'tok-demo-005',
    creada_en: '2026-12-16T00:40:00Z',
    cliente: {
      id: 'cli-005',
      nombre: 'Matías Contreras',
      telefono: '+56 9 5512 3344',
      correo: 'matias.c@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-009',
        cita_id: 'cita-005',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-16T00:40:03Z',
      },
      {
        id: 'not-010',
        cita_id: 'cita-005',
        tipo: 'recordatorio_2h',
        canal: 'whatsapp',
        estado: 'pendiente',
        detalle_error: null,
        enviada_en: null,
      },
    ],
  },
  {
    id: 'cita-006',
    cliente_id: 'cli-006',
    inicio: '2026-12-17T13:00:00Z', // Mañana 10:00 CL (no entra en conteo de hoy)
    fin: '2026-12-17T13:30:00Z',
    estado: 'confirmada',
    token_gestion: 'tok-demo-006',
    creada_en: '2026-12-15T22:15:00Z',
    cliente: {
      id: 'cli-006',
      nombre: 'Fernanda Díaz',
      telefono: '+56 9 4488 7766',
      correo: 'fernanda.diaz@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-011',
        cita_id: 'cita-006',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-15T22:15:04Z',
      },
    ],
  },
  {
    id: 'cita-007',
    cliente_id: 'cli-007',
    inicio: '2026-12-17T15:30:00Z', // Mañana 12:30 CL
    fin: '2026-12-17T16:00:00Z',
    estado: 'cancelada',
    token_gestion: 'tok-demo-007',
    creada_en: '2026-12-16T09:10:00Z',
    cliente: {
      id: 'cli-007',
      nombre: 'Sebastián Morales',
      telefono: '+56 9 3311 2244',
      correo: 'sebastian.m@ejemplo.cl',
      acepta_avisos: true,
    },
    notificaciones: [
      {
        id: 'not-012',
        cita_id: 'cita-007',
        tipo: 'confirmacion',
        canal: 'correo',
        estado: 'enviado',
        detalle_error: null,
        enviada_en: '2026-12-16T09:10:05Z',
      },
    ],
  },
];
