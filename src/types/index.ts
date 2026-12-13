export type EstadoCita = 'confirmada' | 'cancelada' | 'atendida';

export type TipoNotificacion =
  | 'confirmacion'
  | 'recordatorio_24h'
  | 'recordatorio_2h';

export type CanalNotificacion = 'correo' | 'whatsapp';

export type EstadoNotificacion = 'pendiente' | 'enviado' | 'fallido';

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  correo: string;
  acepta_avisos: boolean;
  creado_en: string;
}

export interface Cita {
  id: string;
  cliente_id: string;
  inicio: string;
  fin: string;
  estado: EstadoCita;
  token_gestion: string;
  creada_en: string;
}

export interface Notificacion {
  id: string;
  cita_id: string;
  tipo: TipoNotificacion;
  canal: CanalNotificacion;
  estado: EstadoNotificacion;
  detalle_error: string | null;
  enviada_en: string | null;
}

export interface Horario {
  id: string;
  dia_semana: number;
  hora_apertura: string;
  hora_cierre: string;
  duracion_minutos: number;
}

export interface Bloqueo {
  id: string;
  fecha: string;
  motivo: string | null;
}
