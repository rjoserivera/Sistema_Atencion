'use client';

import type { FiltroEstado, ResumenDiario } from './mockData';

export interface DailySummaryCardsProps {
  resumen: ResumenDiario;
  estadoActivo: FiltroEstado;
  tituloTotal?: string;
  onSelectEstado: (estado: FiltroEstado) => void;
}

interface SummaryCardConfig {
  id: keyof ResumenDiario;
  estadoFiltro: FiltroEstado;
  titulo: string;
  subtitulo: string;
  indicadorClass: string;
  valorClass: string;
  activeClass: string;
}

const TARJETAS_RESUMEN: SummaryCardConfig[] = [
  {
    id: 'total',
    estadoFiltro: 'todas',
    titulo: 'Citas de hoy',
    subtitulo: 'Total agendado en el día',
    indicadorClass: 'bg-zinc-400 dark:bg-zinc-500',
    valorClass: 'text-zinc-900 dark:text-zinc-50',
    activeClass:
      'border-zinc-400 ring-2 ring-zinc-400/40 dark:border-zinc-500 dark:ring-zinc-500/40',
  },
  {
    id: 'confirmadas',
    estadoFiltro: 'confirmada',
    titulo: 'Confirmadas',
    subtitulo: 'Activas por atender',
    indicadorClass: 'bg-emerald-500',
    valorClass: 'text-emerald-700 dark:text-emerald-400',
    activeClass:
      'border-emerald-500 ring-2 ring-emerald-500/30 dark:border-emerald-500 dark:ring-emerald-500/30',
  },
  {
    id: 'atendidas',
    estadoFiltro: 'atendida',
    titulo: 'Atendidas',
    subtitulo: 'Completadas en la jornada',
    indicadorClass: 'bg-sky-500',
    valorClass: 'text-sky-700 dark:text-sky-400',
    activeClass:
      'border-sky-500 ring-2 ring-sky-500/30 dark:border-sky-500 dark:ring-sky-500/30',
  },
  {
    id: 'canceladas',
    estadoFiltro: 'cancelada',
    titulo: 'Canceladas',
    subtitulo: 'Bloques liberados',
    indicadorClass: 'bg-rose-500',
    valorClass: 'text-rose-700 dark:text-rose-400',
    activeClass:
      'border-rose-500 ring-2 ring-rose-500/30 dark:border-rose-500 dark:ring-rose-500/30',
  },
];

/**
 * Tarjetas de métricas del día que funcionan como filtros rápidos del listado (3.B1 + 3.B3).
 */
export function DailySummaryCards({
  resumen,
  estadoActivo,
  tituloTotal = 'Citas de hoy',
  onSelectEstado,
}: DailySummaryCardsProps) {
  return (
    <section aria-label="Resumen de citas del día">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {TARJETAS_RESUMEN.map((tarjeta) => {
          const esActiva = estadoActivo === tarjeta.estadoFiltro;
          const titulo = tarjeta.id === 'total' ? tituloTotal : tarjeta.titulo;
          const siguienteEstado =
            esActiva && tarjeta.estadoFiltro !== 'todas'
              ? 'todas'
              : tarjeta.estadoFiltro;

          return (
            <button
              key={tarjeta.id}
              type="button"
              aria-pressed={esActiva}
              onClick={() => onSelectEstado(siguienteEstado)}
              className={`cursor-pointer rounded-xl border bg-white p-4 text-left shadow-xs transition-all hover:border-zinc-300 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:p-5 ${
                esActiva
                  ? tarjeta.activeClass
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 sm:text-sm">
                  {titulo}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${tarjeta.indicadorClass}`}
                />
              </div>

              <p
                className={`mt-2 text-2xl font-bold tabular-nums sm:text-3xl ${tarjeta.valorClass}`}
              >
                {resumen[tarjeta.id]}
              </p>

              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {tarjeta.subtitulo}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
