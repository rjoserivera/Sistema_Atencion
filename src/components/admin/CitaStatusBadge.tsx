import type { EstadoCita } from '@/types';

interface EstadoVisualConfig {
  etiqueta: string;
  badgeClass: string;
  dotClass: string;
}

const ESTADOS_CITA_UI: Record<EstadoCita, EstadoVisualConfig> = {
  confirmada: {
    etiqueta: 'Confirmada',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
  },
  atendida: {
    etiqueta: 'Atendida',
    badgeClass:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/60 dark:text-sky-300',
    dotClass: 'bg-sky-500',
  },
  cancelada: {
    etiqueta: 'Cancelada',
    badgeClass:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300',
    dotClass: 'bg-rose-500',
  },
};

export interface CitaStatusBadgeProps {
  estado: EstadoCita;
}

/**
 * Insignia visual consistente para el estado de una cita.
 */
export function CitaStatusBadge({ estado }: CitaStatusBadgeProps) {
  const config = ESTADOS_CITA_UI[estado];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.badgeClass}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`}
      />
      {config.etiqueta}
    </span>
  );
}
