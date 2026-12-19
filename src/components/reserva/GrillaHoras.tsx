'use client';

import type { BloqueHorario } from './datos-mock';

interface GrillaHorasProps {
  bloques: BloqueHorario[];
  horaSeleccionada: string | null;
  onSeleccionarHora: (hora: string) => void;
}

const GRUPOS = [
  { titulo: 'Mañana', incluye: (hora: string) => hora < '12:00' },
  { titulo: 'Tarde', incluye: (hora: string) => hora >= '12:00' },
];

export function GrillaHoras({ bloques, horaSeleccionada, onSeleccionarHora }: GrillaHorasProps) {
  if (bloques.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No quedan horas para este día. Prueba con otra fecha.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {GRUPOS.map(({ titulo, incluye }) => {
        const delGrupo = bloques.filter((b) => incluye(b.hora));
        if (delGrupo.length === 0) return null;
        const libres = delGrupo.filter((b) => b.estado === 'disponible').length;
        const idTitulo = `grupo-${titulo.toLowerCase()}`;

        return (
          <section key={titulo} aria-labelledby={idTitulo} className="flex flex-col gap-2">
            <h3 id={idTitulo} className="flex items-baseline justify-between text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              {titulo}
              <span className="font-normal normal-case tracking-normal">
                {libres === 0 ? 'Sin horas libres' : `${libres} ${libres === 1 ? 'libre' : 'libres'}`}
              </span>
            </h3>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
              {delGrupo.map(({ hora, estado }) => (
                <li key={hora}>
                  <BotonHora
                    hora={hora}
                    ocupado={estado === 'ocupado'}
                    seleccionado={hora === horaSeleccionada}
                    onSeleccionar={onSeleccionarHora}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function BotonHora({
  hora,
  ocupado,
  seleccionado,
  onSeleccionar,
}: {
  hora: string;
  ocupado: boolean;
  seleccionado: boolean;
  onSeleccionar: (hora: string) => void;
}) {
  const estilo = ocupado
    ? 'border-zinc-200 bg-zinc-50 text-zinc-400 line-through cursor-not-allowed dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600'
    : seleccionado
      ? 'border-blue-600 bg-blue-600 text-white font-semibold shadow-sm'
      : 'border-zinc-300 bg-white text-zinc-900 hover:border-blue-600 hover:text-blue-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-400 dark:hover:text-blue-300';

  return (
    <button
      type="button"
      disabled={ocupado}
      aria-pressed={seleccionado}
      aria-label={ocupado ? `${hora}, ocupada` : hora}
      onClick={() => onSeleccionar(hora)}
      className={`flex h-11 w-full items-center justify-center rounded-xl border text-sm tabular-nums transition-colors ${estilo}`}
    >
      {hora}
    </button>
  );
}
