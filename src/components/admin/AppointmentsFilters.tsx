'use client';

import type { FiltroEstado, FiltroFecha, FiltrosPanel } from './mockData';

export interface AppointmentsFiltersProps {
  filtros: FiltrosPanel;
  totalResultados: number;
  onChange: (nuevosFiltros: FiltrosPanel) => void;
  onReset: () => void;
}

const OPCIONES_FECHA: { value: FiltroFecha; label: string }[] = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'manana', label: 'Mañana' },
  { value: 'todas', label: 'Todas las fechas' },
  { value: 'personalizada', label: 'Elegir fecha…' },
];

const OPCIONES_ESTADO: { value: FiltroEstado; label: string }[] = [
  { value: 'todas', label: 'Todos los estados' },
  { value: 'confirmada', label: 'Confirmada' },
  { value: 'atendida', label: 'Atendida' },
  { value: 'cancelada', label: 'Cancelada' },
];

const inputClass =
  'h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-medium text-[#121316] outline-none transition-colors focus:border-[#0891B2] focus:bg-white focus:ring-2 focus:ring-[#00D2D3]/20 dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-[#00D2D3]';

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
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-[#111113] sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="filtro-fecha"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400"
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
            className={inputClass}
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
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400"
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
              className={inputClass}
            />
          </div>
        )}

        <div className="lg:col-span-3">
          <label
            htmlFor="filtro-estado"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400"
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
            className={inputClass}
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
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-zinc-400"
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
            placeholder="Nombre, correo o teléfono"
            className={`${inputClass} placeholder:text-slate-400 dark:placeholder:text-zinc-500`}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-white/[0.06] dark:text-zinc-400">
        <p>
          Mostrando{' '}
          <span className="font-semibold tabular-nums text-[#121316] dark:text-zinc-100">
            {totalResultados}
          </span>{' '}
          {totalResultados === 1 ? 'resultado' : 'resultados'}
        </p>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onReset}
            className="font-semibold text-[#0891B2] hover:underline dark:text-[#5CE8E9]"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </section>
  );
}
