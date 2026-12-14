'use client';

import { useState } from 'react';
import { Calendario } from './Calendario';
import { GrillaHoras } from './GrillaHoras';
import { DURACION_CITA_MINUTOS, bloquesDelDia, proximaHoraLibre, tieneHorasLibres } from './datos-mock';
import {
  aHora,
  aMinutos,
  conMayusculaInicial,
  fechaCorta,
  fechaLarga,
  mesesEntre,
  partesFecha,
  sumarMeses,
} from './fechas';
import { useAhoraSantiago } from './useAhoraSantiago';

export interface SeleccionFechaHora {
  /** "AAAA-MM-DD" */
  fecha: string;
  /** "HH:mm" en hora de Chile */
  hora: string;
}

interface SelectorFechaHoraProps {
  seleccionInicial?: SeleccionFechaHora | null;
  onContinuar: (seleccion: SeleccionFechaHora) => void;
}

/** M01 · Elegir fecha y hora */
export function SelectorFechaHora({ seleccionInicial = null, onContinuar }: SelectorFechaHoraProps) {
  const ahora = useAhoraSantiago();
  // null = mostrar el mes de la fecha elegida (o el mes actual si no hay)
  const [mesesElegidos, setMesesElegidos] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string | null>(seleccionInicial?.fecha ?? null);
  const [hora, setHora] = useState<string | null>(seleccionInicial?.hora ?? null);

  if (!ahora) return <EsqueletoSelector />;

  const mesActual = partesFecha(ahora.fecha);
  const desplazamientoMes = mesesElegidos ?? (fecha ? Math.max(0, mesesEntre(ahora.fecha, fecha)) : 0);
  const mesVisible = sumarMeses({ anio: mesActual.anio, mes: mesActual.mes }, desplazamientoMes);
  const bloques = fecha ? bloquesDelDia(fecha, ahora) : [];
  const horaValida = hora !== null && bloques.some((b) => b.hora === hora && b.estado === 'disponible');
  const puedeContinuar = fecha !== null && horaValida;
  const proxima = proximaHoraLibre(ahora);
  const proximaYaElegida = proxima !== null && proxima.fecha === fecha && proxima.hora === hora;

  function seleccionarFecha(nuevaFecha: string) {
    // Tocar de nuevo el día ya elegido no cambia nada (se conserva la hora).
    if (nuevaFecha === fecha) return;
    setFecha(nuevaFecha);
    setHora(null);
  }

  function elegirProxima() {
    if (!proxima || !ahora) return;
    setFecha(proxima.fecha);
    setHora(proxima.hora);
    setMesesElegidos(Math.max(0, mesesEntre(ahora.fecha, proxima.fecha)));
  }

  return (
    <div className="flex flex-col gap-6">
      {proxima && !proximaYaElegida && (
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900 dark:bg-blue-950/40">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            Próxima hora disponible:{' '}
            <strong>
              {fechaCorta(proxima.fecha)} · {proxima.hora}
            </strong>
          </p>
          <button
            type="button"
            onClick={elegirProxima}
            className="h-11 shrink-0 rounded-full border border-blue-600 px-5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-600 hover:text-white dark:border-blue-400 dark:text-blue-200 dark:hover:bg-blue-500 dark:hover:text-white"
          >
            Elegir esta hora
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
        <section aria-labelledby="titulo-fecha" className="flex flex-col gap-3">
          <h2 id="titulo-fecha" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            1. Elige una fecha
          </h2>
          <Calendario
            mes={mesVisible}
            hoy={ahora.fecha}
            fechaSeleccionada={fecha}
            puedeRetroceder={desplazamientoMes > 0}
            esDiaReservable={(f) => tieneHorasLibres(f, ahora)}
            onCambiarMes={(cantidad) => setMesesElegidos(Math.max(0, desplazamientoMes + cantidad))}
            onSeleccionarFecha={seleccionarFecha}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Citas de {DURACION_CITA_MINUTOS} minutos. Atendemos de lunes a viernes. Horario de Chile continental.
          </p>
        </section>

        <section aria-labelledby="titulo-hora" className="flex flex-col gap-3">
          <h2 id="titulo-hora" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            2. Elige una hora
          </h2>
          {fecha ? (
            <>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{conMayusculaInicial(fechaLarga(fecha))}</p>
              <GrillaHoras bloques={bloques} horaSeleccionada={hora} onSeleccionarHora={setHora} />
              <Leyenda />
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              Primero elige una fecha en el calendario.
            </p>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 -mx-4 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:rounded-2xl sm:border sm:px-4 dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
            {puedeContinuar ? (
              <>
                Tu hora:{' '}
                <strong className="text-zinc-900 dark:text-zinc-100">
                  {fechaCorta(fecha)} · {hora} a {aHora(aMinutos(hora!) + DURACION_CITA_MINUTOS)}
                </strong>
              </>
            ) : (
              'Elige fecha y hora para continuar.'
            )}
          </p>
          <button
            type="button"
            disabled={!puedeContinuar}
            onClick={() => puedeContinuar && onContinuar({ fecha, hora: hora! })}
            className="h-12 w-full rounded-full bg-blue-600 px-8 text-base font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 sm:w-auto dark:disabled:bg-zinc-800"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}

function Leyenda() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400" aria-label="Leyenda">
      <li className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900" /> Disponible
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded bg-blue-600" /> Seleccionada
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800" /> Ocupada
      </li>
    </ul>
  );
}

/** Se muestra mientras la página carga en el navegador; mismo tamaño que el contenido real. */
function EsqueletoSelector() {
  return (
    <div className="grid animate-pulse gap-6 lg:grid-cols-2 lg:gap-8" aria-busy="true" aria-label="Cargando calendario">
      <div className="flex flex-col gap-3">
        <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-80 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
      <div className="flex flex-col gap-3">
        <div className="h-4 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-24 rounded-xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    </div>
  );
}
