'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  DIAS_CORTOS_LUNES_PRIMERO,
  NOMBRES_MESES,
  aFechaISO,
  diaSemana,
  fechaLarga,
  mesesEntre,
  partesFecha,
  semanasDelMes,
  sumarDias,
  type MesCalendario,
} from './fechas';

interface CalendarioProps {
  mes: MesCalendario;
  hoy: string;
  fechaSeleccionada: string | null;
  puedeRetroceder: boolean;
  esDiaReservable: (fecha: string) => boolean;
  onCambiarMes: (cantidad: number) => void;
  onSeleccionarFecha: (fecha: string) => void;
}

/**
 * Calendario mensual. Con teclado se mueve como el patrón de selector de
 * fechas de WAI-ARIA: flechas (día y semana), Inicio/Fin (semana) y
 * Re Pág/Av Pág (mes). Solo el día activo recibe Tab.
 */
export function Calendario({
  mes,
  hoy,
  fechaSeleccionada,
  puedeRetroceder,
  esDiaReservable,
  onCambiarMes,
  onSeleccionarFecha,
}: CalendarioProps) {
  const titulo = `${NOMBRES_MESES[mes.mes - 1]} ${mes.anio}`;
  const tablaRef = useRef<HTMLTableElement>(null);
  const [enfocada, setEnfocada] = useState<string | null>(null);
  const debeEnfocar = useRef(false);

  const primerDia = aFechaISO(mes.anio, mes.mes, 1);
  const enEsteMes = (fecha: string | null): fecha is string =>
    fecha !== null && mesesEntre(primerDia, fecha) === 0 && fecha >= hoy;
  const diaActivo = [enfocada, fechaSeleccionada, hoy].find(enEsteMes) ?? primerDia;

  // Después de moverse con el teclado, el foco sigue al día activo
  // (también cuando el movimiento cambió de mes).
  useEffect(() => {
    if (!debeEnfocar.current) return;
    debeEnfocar.current = false;
    tablaRef.current?.querySelector<HTMLButtonElement>(`[data-fecha="${diaActivo}"]`)?.focus();
  }, [diaActivo]);

  function moverA(destino: string) {
    const limitado = destino < hoy ? hoy : destino;
    const saltoDeMes = mesesEntre(primerDia, limitado);
    debeEnfocar.current = true;
    setEnfocada(limitado);
    if (saltoDeMes !== 0) onCambiarMes(saltoDeMes);
  }

  function alPresionarTecla(evento: KeyboardEvent<HTMLButtonElement>, fecha: string) {
    const lunesPrimero = (diaSemana(fecha) + 6) % 7;
    const movimientos: Record<string, () => string> = {
      ArrowLeft: () => sumarDias(fecha, -1),
      ArrowRight: () => sumarDias(fecha, 1),
      ArrowUp: () => sumarDias(fecha, -7),
      ArrowDown: () => sumarDias(fecha, 7),
      Home: () => sumarDias(fecha, -lunesPrimero),
      End: () => sumarDias(fecha, 6 - lunesPrimero),
      PageUp: () => mismoDiaOtroMes(fecha, -1),
      PageDown: () => mismoDiaOtroMes(fecha, 1),
    };
    const calcular = movimientos[evento.key];
    if (!calcular) return;
    evento.preventDefault();
    moverA(calcular());
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex items-center justify-between">
        <BotonMes
          etiqueta="Mes anterior"
          deshabilitado={!puedeRetroceder}
          onClick={() => onCambiarMes(-1)}
        >
          ◀
        </BotonMes>
        <p className="text-base font-semibold capitalize" aria-live="polite">
          {titulo}
        </p>
        <BotonMes etiqueta="Mes siguiente" onClick={() => onCambiarMes(1)}>
          ▶
        </BotonMes>
      </div>

      <table ref={tablaRef} className="w-full table-fixed border-collapse" aria-label={`Calendario de ${titulo}`}>
        <thead>
          <tr>
            {DIAS_CORTOS_LUNES_PRIMERO.map((dia, i) => (
              <th
                key={i}
                scope="col"
                className="pb-2 text-center text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >
                {dia}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDelMes(mes).map((semana, i) => (
            <tr key={i}>
              {semana.map((fecha, j) => (
                <td key={j} className="p-0.5 text-center">
                  {fecha && (
                    <DiaCalendario
                      fecha={fecha}
                      esHoy={fecha === hoy}
                      seleccionado={fecha === fechaSeleccionada}
                      habilitado={esDiaReservable(fecha)}
                      tabulable={fecha === diaActivo}
                      onSeleccionar={onSeleccionarFecha}
                      onTecla={alPresionarTecla}
                      onFoco={setEnfocada}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sr-only">
        Usa las flechas para moverte entre días, Re Pág y Av Pág para cambiar de mes.
      </p>
    </div>
  );
}

/** Mismo día del mes en el mes anterior o siguiente (ajustado al último día si no existe). */
function mismoDiaOtroMes(fecha: string, cantidad: number): string {
  const { anio, mes, dia } = partesFecha(fecha);
  const indice = anio * 12 + (mes - 1) + cantidad;
  const nuevoAnio = Math.floor(indice / 12);
  const nuevoMes = (indice % 12) + 1;
  const ultimoDia = new Date(Date.UTC(nuevoAnio, nuevoMes, 0)).getUTCDate();
  return aFechaISO(nuevoAnio, nuevoMes, Math.min(dia, ultimoDia));
}

function BotonMes({
  etiqueta,
  deshabilitado = false,
  onClick,
  children,
}: {
  etiqueta: string;
  deshabilitado?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      disabled={deshabilitado}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full text-sm text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  );
}

function DiaCalendario({
  fecha,
  esHoy,
  seleccionado,
  habilitado,
  tabulable,
  onSeleccionar,
  onTecla,
  onFoco,
}: {
  fecha: string;
  esHoy: boolean;
  seleccionado: boolean;
  habilitado: boolean;
  tabulable: boolean;
  onSeleccionar: (fecha: string) => void;
  onTecla: (evento: KeyboardEvent<HTMLButtonElement>, fecha: string) => void;
  onFoco: (fecha: string) => void;
}) {
  const estilo = seleccionado
    ? 'bg-blue-600 text-white font-semibold shadow-sm'
    : habilitado
      ? 'text-zinc-900 hover:bg-blue-50 dark:text-zinc-100 dark:hover:bg-zinc-800'
      : 'text-zinc-300 cursor-not-allowed dark:text-zinc-600';

  // Los días no disponibles usan aria-disabled (no disabled) para que el
  // teclado pueda pasar por ellos, como recomienda WAI-ARIA.
  return (
    <button
      type="button"
      data-fecha={fecha}
      tabIndex={tabulable ? 0 : -1}
      aria-disabled={!habilitado || undefined}
      aria-pressed={seleccionado}
      aria-current={esHoy ? 'date' : undefined}
      aria-label={`${fechaLarga(fecha)}${habilitado ? '' : ', sin horas disponibles'}`}
      onClick={() => habilitado && onSeleccionar(fecha)}
      onKeyDown={(e) => onTecla(e, fecha)}
      onFocus={() => onFoco(fecha)}
      className={`mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${estilo} ${
        esHoy && !seleccionado ? 'ring-1 ring-blue-600 ring-inset' : ''
      }`}
    >
      {partesFecha(fecha).dia}
    </button>
  );
}
