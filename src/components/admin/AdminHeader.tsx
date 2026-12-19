export interface AdminHeaderProps {
  fechaLabel: string;
  enVivo?: boolean;
  onLogout?: () => void;
}

/**
 * Encabezado principal del panel administrativo (M06).
 * Muestra título, fecha activa en hora de Chile, estado de conexión en vivo
 * y acceso de salida (placeholder visual en Nivel 3).
 */
export function AdminHeader({
  fechaLabel,
  enVivo = true,
  onLogout,
}: AdminHeaderProps) {
  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Administración · Agenda
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Panel de citas
            </h1>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              America/Santiago
            </span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {fechaLabel}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
              enVivo
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                enVivo ? 'bg-emerald-500' : 'bg-zinc-400'
              }`}
            />
            {enVivo ? 'En vivo' : 'Sin conexión'}
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={!onLogout}
            title={
              onLogout
                ? 'Cerrar sesión'
                : 'El cierre de sesión se conectará con Supabase Auth en el Nivel 5'
            }
            className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}
