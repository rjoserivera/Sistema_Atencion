'use client';

import { CalendarPlus, Loader2, Send } from 'lucide-react';
import type { CitaPanelItem } from './mockData';

export interface AppointmentActionsProps {
  cita: CitaPanelItem;
  reenviando?: boolean;
  onMarcarAtendida: (cita: CitaPanelItem) => void;
  onSolicitarReagendar: (cita: CitaPanelItem) => void;
  onSolicitarCancelar: (cita: CitaPanelItem) => void;
  onReenviarInfo: (cita: CitaPanelItem) => void;
  onAgendarNueva: (cita: CitaPanelItem) => void;
}

/**
 * Botones de acción por cita: Reenviar información, Marcar atendida, Reagendar, Cancelar
 * y Agendar nueva hora cuando la cita ya fue atendida o cancelada.
 */
export function AppointmentActions({
  cita,
  reenviando = false,
  onMarcarAtendida,
  onSolicitarReagendar,
  onSolicitarCancelar,
  onReenviarInfo,
  onAgendarNueva,
}: AppointmentActionsProps) {
  if (cita.estado !== 'confirmada') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 dark:text-zinc-400">
          {cita.estado === 'atendida' ? 'Atención completada' : 'Horario liberado'}
        </span>
        <button
          type="button"
          onClick={() => onAgendarNueva(cita)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#00D2D3]/40 bg-[#00D2D3]/10 px-2.5 py-1 text-xs font-semibold text-[#0891B2] transition-colors hover:bg-[#00D2D3]/20 dark:border-[#00D2D3]/30 dark:text-[#5CE8E9]"
        >
          <CalendarPlus className="h-3 w-3" />
          Agendar nueva
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={reenviando}
        onClick={() => onReenviarInfo(cita)}
        title="Reenviar correo de confirmación con el enlace de gestión"
        className="inline-flex items-center gap-1 rounded-lg border border-[#00D2D3]/40 bg-[#00D2D3]/10 px-2.5 py-1.5 text-xs font-semibold text-[#0891B2] transition-colors hover:bg-[#00D2D3]/20 disabled:opacity-60 dark:border-[#00D2D3]/30 dark:text-[#5CE8E9]"
      >
        {reenviando ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Send className="h-3 w-3" />
        )}
        Reenviar
      </button>

      <button
        type="button"
        onClick={() => onMarcarAtendida(cita)}
        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
      >
        Atendida
      </button>

      <button
        type="button"
        onClick={() => onSolicitarReagendar(cita)}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        Reagendar
      </button>

      <button
        type="button"
        onClick={() => onSolicitarCancelar(cita)}
        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
      >
        Cancelar
      </button>
    </div>
  );
}
