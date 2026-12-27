'use client';

import Link from 'next/link';
import { DURACION_CITA_MINUTOS } from './datos-mock';
import type { DatosCliente, ResultadoCita } from './FormularioDatos';
import type { SeleccionFechaHora } from './SelectorFechaHora';
import {
  aHora,
  aInstanteUTC,
  aMinutos,
  conMayusculaInicial,
  fechaLarga,
  formatearFechaSantiago,
  formatearHoraSantiago,
} from './fechas';

interface ConfirmacionProps {
  seleccion: SeleccionFechaHora;
  datos: DatosCliente;
  cita?: ResultadoCita | null;
}

const TITULO_EVENTO = 'Cita reservada';
const DETALLE_EVENTO = `Cita de ${DURACION_CITA_MINUTOS} minutos. Para cambiarla o cancelarla usa el enlace del correo de confirmación.`;

/** Date → "20261215T123000Z", el formato de Google Calendar y de los archivos .ics */
function formatoCalendario(instante: Date): string {
  return instante.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function enlaceGoogleCalendar(inicio: Date, fin: Date): string {
  const parametros = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITULO_EVENTO,
    dates: `${formatoCalendario(inicio)}/${formatoCalendario(fin)}`,
    details: DETALLE_EVENTO,
    ctz: 'America/Santiago',
  });
  return `https://calendar.google.com/calendar/render?${parametros.toString()}`;
}

/** Archivo .ics para Apple Calendar, Outlook y otros. */
function enlaceArchivoIcs(seleccion: SeleccionFechaHora, inicio: Date, fin: Date): string {
  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sistema de Agendamiento//Reserva//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${seleccion.fecha}-${seleccion.hora.replace(':', '')}@sistema-agendamiento`,
    `DTSTAMP:${formatoCalendario(inicio)}`,
    `DTSTART:${formatoCalendario(inicio)}`,
    `DTEND:${formatoCalendario(fin)}`,
    `SUMMARY:${TITULO_EVENTO}`,
    `DESCRIPTION:${DETALLE_EVENTO}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${TITULO_EVENTO}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lineas.join('\r\n'))}`;
}

/** M03 · Confirmación */
export function Confirmacion({ seleccion, datos, cita }: ConfirmacionProps) {
  const fechaMostrar = cita?.inicio ? formatearFechaSantiago(cita.inicio) : seleccion.fecha;
  const horaInicio = cita?.inicio ? formatearHoraSantiago(cita.inicio) : seleccion.hora;
  const horaFin = cita?.fin
    ? formatearHoraSantiago(cita.fin)
    : aHora(aMinutos(seleccion.hora) + DURACION_CITA_MINUTOS);
  const fecha = conMayusculaInicial(fechaLarga(fechaMostrar)).replace(/ de \d{4}$/, '');
  const inicio = cita?.inicio ? new Date(cita.inicio) : aInstanteUTC(seleccion.fecha, seleccion.hora);
  const fin = cita?.fin ? new Date(cita.fin) : aInstanteUTC(seleccion.fecha, horaFin);
  const claseBotonSecundario =
    'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-300 px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-blue-600 hover:text-blue-700 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-blue-400 dark:hover:text-blue-300';

  return (
    <section
      aria-labelledby="titulo-confirmacion"
      className="flex flex-col items-center gap-5 rounded-2xl border border-zinc-200 bg-white px-5 py-8 text-center sm:px-8 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div
        aria-hidden="true"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl dark:bg-green-900/40"
      >
        ✅
      </div>

      <h2 id="titulo-confirmacion" className="text-2xl font-bold tracking-tight">
        ¡Cita confirmada!
      </h2>

      <div>
        <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{fecha}</p>
        <p className="text-base text-zinc-700 dark:text-zinc-300">
          {horaInicio} a {horaFin} · {DURACION_CITA_MINUTOS} minutos
        </p>
      </div>

      <div className="flex w-full flex-col gap-2">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Agrégala a tu calendario</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <a
            href={enlaceGoogleCalendar(inicio, fin)}
            target="_blank"
            rel="noopener noreferrer"
            className={claseBotonSecundario}
          >
            📅 Google Calendar
            <span className="sr-only">(se abre en otra pestaña)</span>
          </a>
          <a href={enlaceArchivoIcs(seleccion, inicio, fin)} download="cita.ics" className={claseBotonSecundario}>
            ⬇ Apple u Outlook (.ics)
          </a>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          Te enviamos un correo a <strong className="break-all text-zinc-900 dark:text-zinc-100">{datos.correo}</strong>{' '}
          con el detalle y un enlace para cambiar o cancelar tu cita.
        </p>
        {datos.aceptaAvisos ? (
          <p>Recibirás recordatorios por WhatsApp 24 h y 2 h antes.</p>
        ) : (
          <p>No te enviaremos recordatorios por WhatsApp porque no aceptaste los avisos.</p>
        )}
        {cita?.token_gestion && (
          <p className="pt-1">
            ¿Necesitas cambiarla o cancelarla?{' '}
            <Link
              href={`/cita/${cita.token_gestion}`}
              className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800 dark:text-blue-300"
            >
              Gestionar mi cita
            </Link>
          </p>
        )}
      </div>

      <Link
        href="/"
        className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-blue-600 px-8 text-base font-semibold text-white transition-colors hover:bg-blue-700 sm:w-auto"
      >
        Volver al inicio
      </Link>
    </section>
  );
}
