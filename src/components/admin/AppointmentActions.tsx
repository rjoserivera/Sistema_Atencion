'use client';

import type { CitaPanelItem } from './mockData';

export interface AppointmentActionsProps {
  cita: CitaPanelItem;
  onMarcarAtendida: (cita: CitaPanelItem) => void;
  onSolicitarReagendar: (cita: CitaPanelItem) => void;
  onSolicitarCancelar: (cita: CitaPanelItem) => void;
}

/**
 * Botones de acción por cita (3.B4): Marcar atendida, Reagendar y Cancelar.
 * Solo están activos cuando la cita se encuentra en estado `confirmada`.
 */
export function AppointmentActions({
  cita,
  onMarcarAtendida,
  onSolicitarReagendar,
  onSolicitarCancelar,
}: AppointmentActionsProps) {
  if (cita.estado !== 'confirmada') {
    return (
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {cita.estado === 'atendida'
          ? 'Atención completada'
          : 'Horario liberado'}
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => onMarcarAtendida(cita)}
        className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-800 transition-colors hover:bg-sky-100 dark:border-sky-900/60 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60"
      >
        Marcar atendida
      </button>

      <button
        type="button"
        onClick={() => onSolicitarReagendar(cita)}
        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        Reagendar
      </button>

      <button
        type="button"
        onClick={() => onSolicitarCancelar(cita)}
        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-800 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
      >
        Cancelar
      </button>
    </div>
  );
}
