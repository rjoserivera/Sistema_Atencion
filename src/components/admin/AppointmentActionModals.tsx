'use client';

import { useEffect, useState } from 'react';
import {
  BLOQUES_HORARIOS_MOCK,
  type CitaPanelItem,
  construirRangoUtcDesdeChile,
  formatearFechaCortaChile,
  formatearHoraChile,
  formatearRangoHoraChile,
  obtenerFechaChileISO,
} from './mockData';

export interface CancelAppointmentModalProps {
  cita: CitaPanelItem;
  onConfirmar: (citaId: string) => void;
  onCerrar: () => void;
}

/**
 * Diálogo de confirmación para cancelar una cita desde el panel (3.B4).
 */
export function CancelAppointmentModal({
  cita,
  onConfirmar,
  onCerrar,
}: CancelAppointmentModalProps) {
  useEffect(() => {
    const manejarEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', manejarEscape);
    return () => window.removeEventListener('keydown', manejarEscape);
  }, [onCerrar]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-cancelar-cita"
    >
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
        <h3
          id="titulo-cancelar-cita"
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
        >
          Cancelar cita
        </h3>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          ¿Confirmas cancelar la cita de{' '}
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {cita.cliente.nombre}
          </span>{' '}
          el{' '}
          <span className="font-medium">
            {formatearFechaCortaChile(cita.inicio)}
          </span>{' '}
          a las{' '}
          <span className="font-medium tabular-nums">
            {formatearRangoHoraChile(cita.inicio, cita.fin)}
          </span>
          ? El bloque quedará libre.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Volver
          </button>
          <button
            type="button"
            onClick={() => onConfirmar(cita.id)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            Confirmar cancelación
          </button>
        </div>
      </div>
    </div>
  );
}

export interface RescheduleAppointmentModalProps {
  cita: CitaPanelItem;
  citasExistentes: readonly CitaPanelItem[];
  onConfirmar: (citaId: string, nuevaFechaISO: string, nuevaHoraCL: string) => void;
  onCerrar: () => void;
}

/**
 * Diálogo visual para reagendar una cita a otro bloque horario (3.B4).
 */
export function RescheduleAppointmentModal({
  cita,
  citasExistentes,
  onConfirmar,
  onCerrar,
}: RescheduleAppointmentModalProps) {
  const fechaActual = obtenerFechaChileISO(cita.inicio);
  const horaActual = formatearHoraChile(cita.inicio);

  const [fecha, setFecha] = useState(fechaActual);
  const [hora, setHora] = useState(horaActual);

  useEffect(() => {
    const manejarEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', manejarEscape);
    return () => window.removeEventListener('keydown', manejarEscape);
  }, [onCerrar]);

  const horasOcupadas = new Set(
    citasExistentes
      .filter(
        (otra) =>
          otra.id !== cita.id &&
          otra.estado !== 'cancelada' &&
          obtenerFechaChileISO(otra.inicio) === fecha
      )
      .map((otra) => formatearHoraChile(otra.inicio))
  );

  const rangoNuevo = construirRangoUtcDesdeChile(fecha, hora);
  const esMismoHorario = rangoNuevo.inicio === cita.inicio;
  const estaOcupado = horasOcupadas.has(hora);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-reagendar-cita"
    >
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
        <h3
          id="titulo-reagendar-cita"
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
        >
          Reagendar cita
        </h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Cliente:{' '}
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {cita.cliente.nombre}
          </span>
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="reagendar-fecha"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Nueva fecha
            </label>
            <input
              id="reagendar-fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Nuevo bloque (30 min · America/Santiago)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {BLOQUES_HORARIOS_MOCK.map((bloque) => {
                const ocupado = horasOcupadas.has(bloque);
                const seleccionado = hora === bloque;

                return (
                  <button
                    key={bloque}
                    type="button"
                    disabled={ocupado}
                    onClick={() => setHora(bloque)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                      ocupado
                        ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-600'
                        : seleccionado
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {bloque}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!fecha || estaOcupado || esMismoHorario}
            onClick={() => onConfirmar(cita.id, fecha, hora)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Guardar cambio
          </button>
        </div>
      </div>
    </div>
  );
}
