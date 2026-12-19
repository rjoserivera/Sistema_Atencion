'use client';

import { useSyncExternalStore } from 'react';
import { instanteEnSantiago, leerAhoraSantiago, type AhoraSantiago } from './fechas';

// La hora actual solo se lee en el navegador. En el servidor se devuelve null,
// así el HTML prerenderizado no depende del reloj (requisito de cacheComponents).

function suscribirse(avisar: () => void) {
  const intervalo = setInterval(avisar, 30_000);
  return () => clearInterval(intervalo);
}

const leerEnNavegador = () => instanteEnSantiago(new Date());
const leerEnServidor = () => null;

/** Fecha y minutos actuales en Chile; null mientras la página no se hidrata. */
export function useAhoraSantiago(): AhoraSantiago | null {
  const texto = useSyncExternalStore(suscribirse, leerEnNavegador, leerEnServidor);
  return texto ? leerAhoraSantiago(texto) : null;
}
