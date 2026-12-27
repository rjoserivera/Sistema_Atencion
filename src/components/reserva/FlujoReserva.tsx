'use client';

import { useEffect, useRef, useState } from 'react';
import { Confirmacion } from './Confirmacion';
import { DATOS_VACIOS, FormularioDatos, type DatosCliente, type ResultadoCita } from './FormularioDatos';
import { SelectorFechaHora, type SeleccionFechaHora } from './SelectorFechaHora';

const TOTAL_PASOS = 3;
type Paso = 1 | 2 | 3;

function pasoEnUrl(): Paso {
  const valor = new URLSearchParams(window.location.search).get('paso');
  return valor === '2' ? 2 : valor === '3' ? 3 : 1;
}

function urlDelPaso(paso: Paso): string {
  return paso === 1 ? window.location.pathname : `${window.location.pathname}?paso=${paso}`;
}

function subirAlInicio() {
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reducirMovimiento ? 'auto' : 'smooth' });
}

/**
 * Paso a paso de la reserva: M01 → M02 → M03 conectado a las APIs reales.
 * Cada paso queda en el historial (?paso=2, ?paso=3), así el botón Atrás del
 * navegador vuelve al paso anterior en vez de salir de la página.
 */
export function FlujoReserva() {
  const [paso, setPaso] = useState<Paso>(1);
  const [seleccion, setSeleccion] = useState<SeleccionFechaHora | null>(null);
  const [datos, setDatos] = useState<DatosCliente>(DATOS_VACIOS);
  const [cita, setCita] = useState<ResultadoCita | null>(null);
  const [avisoHoraOcupada, setAvisoHoraOcupada] = useState(false);
  const indicadorRef = useRef<HTMLParagraphElement>(null);
  const pasoAnterior = useRef<Paso>(paso);
  // Copias para leer el estado dentro del evento del historial.
  const haySeleccion = useRef(false);
  const confirmada = useRef(false);

  // Al cambiar de paso, el foco va al indicador para lectores de pantalla.
  useEffect(() => {
    if (pasoAnterior.current !== paso) indicadorRef.current?.focus();
    pasoAnterior.current = paso;
  }, [paso]);

  // Botones Atrás y Adelante del navegador.
  useEffect(() => {
    // Si se recargó en ?paso=2 o 3, los datos se perdieron: se parte de cero.
    if (pasoEnUrl() !== 1) window.history.replaceState(null, '', urlDelPaso(1));

    function alNavegar() {
      const destino = pasoEnUrl();
      if (confirmada.current && destino !== 3) {
        // Tras confirmar, volver atrás empieza una reserva nueva.
        confirmada.current = false;
        haySeleccion.current = false;
        setSeleccion(null);
        setDatos(DATOS_VACIOS);
      }
      const posible =
        destino === 1 || (destino === 2 && haySeleccion.current) || (destino === 3 && confirmada.current);
      if (!posible) window.history.replaceState(null, '', urlDelPaso(1));
      setPaso(posible ? destino : 1);
      subirAlInicio();
    }

    window.addEventListener('popstate', alNavegar);
    return () => window.removeEventListener('popstate', alNavegar);
  }, []);

  function volverAElegirHora() {
    // Igual que el botón Atrás del navegador: M02 siempre viene de M01.
    window.history.back();
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex min-h-9 items-center justify-between gap-4">
        {paso === 2 ? (
          <button
            type="button"
            onClick={volverAElegirHora}
            className="-ml-2 rounded-full px-2 py-1 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-zinc-800"
          >
            ◀ Volver
          </button>
        ) : (
          <span />
        )}
        <p
          ref={indicadorRef}
          tabIndex={-1}
          className="text-sm text-zinc-500 outline-none dark:text-zinc-400"
        >
          Paso {paso} de {TOTAL_PASOS}
        </p>
      </header>

      {paso === 1 && (
        <>
          {avisoHoraOcupada && (
            <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
              Ese horario acaba de ser reservado. Elige otra hora.
            </div>
          )}
          <SelectorFechaHora
            seleccionInicial={seleccion}
            onContinuar={(nueva) => {
              setSeleccion(nueva);
              setAvisoHoraOcupada(false);
              haySeleccion.current = true;
              setPaso(2);
              window.history.pushState(null, '', urlDelPaso(2));
              subirAlInicio();
            }}
          />
        </>
      )}

      {paso === 2 && seleccion && (
        <div className="mx-auto w-full max-w-xl">
          <FormularioDatos
            seleccion={seleccion}
            datos={datos}
            onCambiarDatos={setDatos}
            onCambiarSeleccion={volverAElegirHora}
            onHoraOcupada={() => {
              // CU02 A1: el bloque se ocupó mientras el usuario llenaba el formulario.
              setAvisoHoraOcupada(true);
              setSeleccion(null);
              haySeleccion.current = false;
              setPaso(1);
              window.history.replaceState(null, '', urlDelPaso(1));
              subirAlInicio();
            }}
            onConfirmar={(confirmados, citaCreada) => {
              setDatos(confirmados);
              setCita(citaCreada);
              confirmada.current = true;
              setPaso(3);
              window.history.replaceState(null, '', urlDelPaso(3));
              subirAlInicio();
            }}
          />
        </div>
      )}

      {paso === 3 && seleccion && (
        <div className="mx-auto w-full max-w-xl">
          <Confirmacion seleccion={seleccion} datos={datos} cita={cita} />
        </div>
      )}
    </div>
  );
}
