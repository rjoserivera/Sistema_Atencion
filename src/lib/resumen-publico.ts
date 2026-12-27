export type EstadoBloquePublico =
  | 'disponible'
  | 'ocupado'
  | 'atendido'
  | 'pasado';

export interface BloqueResumenPublico {
  hora: string;
  estado: EstadoBloquePublico;
}

export interface ResumenPublicoResponse {
  fecha: string;
  fechaEtiqueta: string;
  esHoy: boolean;
  estadoHoy: {
    abierto: boolean;
    motivoCierre: string | null;
  };
  horario: {
    horaApertura: string;
    horaCierre: string;
    duracionMinutos: number;
  } | null;
  resumen: {
    totalBloques: number;
    disponibles: number;
    ocupados: number;
    atendidas: number;
    pasados: number;
  };
  proximaHoraDisponible: string | null;
  bloques: BloqueResumenPublico[];
  actualizadoEn: string;
}
