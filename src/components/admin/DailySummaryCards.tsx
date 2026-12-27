'use client';

import type { FiltroEstado, ResumenDiario } from './mockData';

export interface DailySummaryCardsProps {
  resumen: ResumenDiario;
  estadoActivo?: FiltroEstado;
  tituloTotal?: string;
  onSelectEstado?: (estado: FiltroEstado) => void;
}

/**
 * Resumen gráfico único del día: barra horizontal de distribución + totales y porcentajes.
 * Solo informativo (la navegación por estado se realiza desde el submenú lateral).
 */
export function DailySummaryCards({
  resumen,
  tituloTotal = 'Citas de hoy',
}: DailySummaryCardsProps) {
  const base = resumen.total > 0 ? resumen.total : 1;
  const pctConfirmadas =
    resumen.total > 0 ? Math.round((resumen.confirmadas / base) * 100) : 0;
  const pctAtendidas =
    resumen.total > 0 ? Math.round((resumen.atendidas / base) * 100) : 0;
  const pctCanceladas =
    resumen.total > 0 ? Math.round((resumen.canceladas / base) * 100) : 0;

  return (
    <section
      aria-label="Distribución de citas del día"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#111113] sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
            Distribución del día
          </p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <h2 className="text-3xl font-black tracking-tight text-[#121316] tabular-nums dark:text-zinc-50">
              {resumen.total}
            </h2>
            <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">
              {tituloTotal}
            </span>
          </div>
        </div>

        {/* Métricas en línea (informativas, sin botones) */}
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-[#00D2D3]"
            />
            <dt className="text-slate-500 dark:text-zinc-400">Confirmadas</dt>
            <dd className="font-bold text-[#121316] tabular-nums dark:text-zinc-100">
              {resumen.confirmadas}{' '}
              <span className="font-mono text-xs font-medium text-[#0891B2] dark:text-[#5CE8E9]">
                ({pctConfirmadas}%)
              </span>
            </dd>
          </div>

          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-emerald-500"
            />
            <dt className="text-slate-500 dark:text-zinc-400">Atendidas</dt>
            <dd className="font-bold text-[#121316] tabular-nums dark:text-zinc-100">
              {resumen.atendidas}{' '}
              <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                ({pctAtendidas}%)
              </span>
            </dd>
          </div>

          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-red-500"
            />
            <dt className="text-slate-500 dark:text-zinc-400">Canceladas</dt>
            <dd className="font-bold text-[#121316] tabular-nums dark:text-zinc-100">
              {resumen.canceladas}{' '}
              <span className="font-mono text-xs font-medium text-red-600 dark:text-red-400">
                ({pctCanceladas}%)
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Única barra gráfica */}
      <div
        className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800"
        role="img"
        aria-label={`Confirmadas ${pctConfirmadas}%, atendidas ${pctAtendidas}%, canceladas ${pctCanceladas}%`}
      >
        {resumen.total > 0 ? (
          <>
            <div
              style={{ width: `${(resumen.confirmadas / base) * 100}%` }}
              className="h-full bg-[#00D2D3] transition-all duration-500"
              title={`Confirmadas: ${resumen.confirmadas} (${pctConfirmadas}%)`}
            />
            <div
              style={{ width: `${(resumen.atendidas / base) * 100}%` }}
              className="h-full bg-emerald-500 transition-all duration-500"
              title={`Atendidas: ${resumen.atendidas} (${pctAtendidas}%)`}
            />
            <div
              style={{ width: `${(resumen.canceladas / base) * 100}%` }}
              className="h-full bg-red-500 transition-all duration-500"
              title={`Canceladas: ${resumen.canceladas} (${pctCanceladas}%)`}
            />
          </>
        ) : (
          <div className="h-full w-full bg-slate-200/70 dark:bg-zinc-800" />
        )}
      </div>
    </section>
  );
}
