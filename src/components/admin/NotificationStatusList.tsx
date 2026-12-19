import type {
  CanalNotificacion,
  EstadoNotificacion,
  Notificacion,
  TipoNotificacion,
} from '@/types';

const TIPO_AVISO_LABEL: Record<TipoNotificacion, string> = {
  confirmacion: 'Correo',
  recordatorio_24h: '24 h',
  recordatorio_2h: '2 h',
};

const CANAL_AVISO_LABEL: Record<CanalNotificacion, string> = {
  correo: 'Correo electrónico',
  whatsapp: 'WhatsApp',
};

interface EstadoAvisoVisual {
  etiqueta: string;
  simbolo: string;
  pillClass: string;
}

const ESTADO_AVISO_UI: Record<EstadoNotificacion, EstadoAvisoVisual> = {
  enviado: {
    etiqueta: 'enviado',
    simbolo: '✓',
    pillClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  pendiente: {
    etiqueta: 'pendiente',
    simbolo: '⏳',
    pillClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300',
  },
  fallido: {
    etiqueta: 'fallido',
    simbolo: '✕',
    pillClass:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300',
  },
};

export interface NotificationStatusListProps {
  notificaciones: readonly Notificacion[];
  aceptaAvisos: boolean;
}

/**
 * Indicador visual del estado de confirmación y recordatorios (RF10 / 3.B4).
 */
export function NotificationStatusList({
  notificaciones,
  aceptaAvisos,
}: NotificationStatusListProps) {
  if (!aceptaAvisos && notificaciones.length === 0) {
    return (
      <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-400">
        Sin consentimiento de avisos
      </span>
    );
  }

  if (notificaciones.length === 0) {
    return (
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        Sin avisos registrados
      </span>
    );
  }

  const fallidas = notificaciones.filter(
    (n) => n.estado === 'fallido' && n.detalle_error
  );

  return (
    <div className="space-y-1.5">
      <ul className="flex flex-wrap gap-1.5" aria-label="Estado de avisos">
        {notificaciones.map((aviso) => {
          const estadoUi = ESTADO_AVISO_UI[aviso.estado];
          const tipoLabel = TIPO_AVISO_LABEL[aviso.tipo];
          const canalLabel = CANAL_AVISO_LABEL[aviso.canal];

          return (
            <li key={aviso.id}>
              <span
                title={
                  aviso.detalle_error
                    ? `${canalLabel} (${tipoLabel}): ${aviso.detalle_error}`
                    : `${canalLabel} (${tipoLabel}): ${estadoUi.etiqueta}`
                }
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${estadoUi.pillClass}`}
              >
                <span aria-hidden="true">{estadoUi.simbolo}</span>
                <span>{tipoLabel}:</span>
                <span>{estadoUi.etiqueta}</span>
              </span>
            </li>
          );
        })}
      </ul>

      {fallidas.map((aviso) => (
        <p
          key={`err-${aviso.id}`}
          className="text-xs text-rose-700 dark:text-rose-400"
        >
          {TIPO_AVISO_LABEL[aviso.tipo]}: {aviso.detalle_error}
        </p>
      ))}
    </div>
  );
}
