'use client';

import type { FiltroEstado, FiltroFecha, FiltrosPanel } from './mockData';

export interface AppointmentsFiltersProps {
  filtros: FiltrosPanel;
  totalResultados: number;
  onChange: (nuevosFiltros: FiltrosPanel) => void;
  onReset: () => void;
}

const OPCIONES_FECHA: { value: FiltroFecha; label: string }[] = [
  { value: 'hoy', label: 'Hoy (16 dic)' },
  { value: 'manana', label: 'Mañana (17 dic)' },
  { value: 'todas', label: 'Todas las fechas' },
  { value: 'personalizada', label: 'Elegir fecha…' },
];

const OPCIONES_ESTADO: { value: FiltroEstado; label: string }[] = [
  { value: 'todas', label: 'Todos los estados' },
  { value: 'confirmada', label: 'Confirmada' },
  { value: 'atendida', label: 'Atendida' },
  { value: 'cancelada', label: 'Cancelada' },
];

/**
 * Barra de filtros visuales por fecha, estado y buscador por nombre/teléfono (3.B3).
 */
export function AppointmentsFilters({
  filtros,
  totalResultados,
  onChange,
  onReset,
}: AppointmentsFiltersProps) {
  const hayFiltrosActivos =
    filtros.fecha !== 'hoy' ||
    filtros.estado !== 'todas' ||
    filtros.busqueda.trim().length > 0;

  return (
    <section
      aria-label="Filtros de citas"
      className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="filtro-fecha"
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Fecha
          </label>
          <select
            id="filtro-fecha"
            value={filtros.fecha}
            onChange={(e) =>
              onChange({
                ...filtros,
                fecha: e.target.value as FiltroFecha,
              })
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {OPCIONES_FECHA.map((opcion) => (
              <option key={opcion.value} value={opcion.value}>
                {opcion.label}
              </option>
            ))}
          </select>
        </div>

        {filtros.fecha === 'personalizada' && (
          <div className="lg:col-span-2">
            <label
              htmlFor="filtro-fecha-personalizada"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Día específico
            </label>
            <input
              id="filtro-fecha-personalizada"
              type="date"
              value={filtros.fechaPersonalizada}
              onChange={(e) =>
                onChange({
                  ...filtros,
                  fechaPersonalizada: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        )}

        <div className="lg:col-span-3">
          <label
            htmlFor="filtro-estado"
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Estado
          </label>
          <select
            id="filtro-estado"
            value={filtros.estado}
            onChange={(e) =>
              onChange({
                ...filtros,
                estado: e.target.value as FiltroEstado,
              })
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {OPCIONES_ESTADO.map((opcion) => (
              <option key={opcion.value} value={opcion.value}>
                {opcion.label}
              </option>
            ))}
          </select>
        </div>

        <div
          className={
            filtros.fecha === 'personalizada'
              ? 'sm:col-span-2 lg:col-span-4'
              : 'sm:col-span-2 lg:col-span-6'
          }
        >
          <label
            htmlFor="buscador-cliente"
            className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Buscar cliente
          </label>
          <input
            id="buscador-cliente"
            type="search"
            value={filtros.busqueda}
            onChange={(e) =>
              onChange({
                ...filtros,
                busqueda: e.target.value,
              })
            }
            placeholder="Nombre o teléfono (ej. Ana o +56 9…)"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <p>
          Mostrando{' '}
          <span className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">
            {totalResultados}
          </span>{' '}
          {totalResultados === 1 ? 'resultado' : 'resultados'}
        </p>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onReset}
            className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </section>
  );
}
