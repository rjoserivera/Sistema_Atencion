'use client';

import { AppointmentActions } from './AppointmentActions';
import { CitaStatusBadge } from './CitaStatusBadge';
import { NotificationStatusList } from './NotificationStatusList';
import {
  type CitaPanelItem,
  formatearFechaCortaChile,
  formatearRangoHoraChile,
} from './mockData';

export interface AppointmentsListProps {
  citas: readonly CitaPanelItem[];
  titulo?: string;
  mensajeVacio?: string;
  onMarcarAtendida: (cita: CitaPanelItem) => void;
  onSolicitarReagendar: (cita: CitaPanelItem) => void;
  onSolicitarCancelar: (cita: CitaPanelItem) => void;
}

/**
 * Listado responsivo de citas (3.B2 + 3.B4):
 * - En pantallas medianas/grandes (`md+`) renderiza una tabla con avisos y acciones.
 * - En celular (`< md`) renderiza tarjetas apiladas con toda la información.
 */
export function AppointmentsList({
  citas,
  titulo = 'Citas agendadas',
  mensajeVacio = 'No hay citas registradas para la vista actual.',
  onMarcarAtendida,
  onSolicitarReagendar,
  onSolicitarCancelar,
}: AppointmentsListProps) {
  return (
    <section
      aria-label={titulo}
      className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-4 dark:border-zinc-800 sm:px-6">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          {titulo}
        </h2>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {citas.length} {citas.length === 1 ? 'cita' : 'citas'}
        </span>
      </div>

      {citas.length === 0 ? (
        <div className="px-4 py-10 text-center sm:px-6">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {mensajeVacio}
          </p>
        </div>
      ) : (
        <>
          {/* Vista escritorio: tabla */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400">
                  <th scope="col" className="px-5 py-3.5">
                    Hora
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Cliente
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Teléfono
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Estado
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Avisos
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {citas.map((cita) => {
                  const rangoHora = formatearRangoHoraChile(
                    cita.inicio,
                    cita.fin
                  );
                  const fechaCorta = formatearFechaCortaChile(cita.inicio);

                  return (
                    <tr
                      key={cita.id}
                      className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                    >
                      <td className="whitespace-nowrap px-5 py-4 align-top">
                        <p className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                          {rangoHora}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {fechaCorta}
                        </p>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {cita.cliente.nombre}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {cita.cliente.correo}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 align-top tabular-nums text-zinc-700 dark:text-zinc-300">
                        {cita.cliente.telefono}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 align-top">
                        <CitaStatusBadge estado={cita.estado} />
                      </td>
                      <td className="px-5 py-4 align-top">
                        <NotificationStatusList
                          notificaciones={cita.notificaciones}
                          aceptaAvisos={cita.cliente.acepta_avisos}
                        />
                      </td>
                      <td className="px-5 py-4 align-top">
                        <AppointmentActions
                          cita={cita}
                          onMarcarAtendida={onMarcarAtendida}
                          onSolicitarReagendar={onSolicitarReagendar}
                          onSolicitarCancelar={onSolicitarCancelar}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Vista celular: tarjetas */}
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 md:hidden">
            {citas.map((cita) => {
              const rangoHora = formatearRangoHoraChile(cita.inicio, cita.fin);
              const fechaCorta = formatearFechaCortaChile(cita.inicio);

              return (
                <article key={cita.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {rangoHora}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {fechaCorta}
                      </p>
                    </div>
                    <CitaStatusBadge estado={cita.estado} />
                  </div>

                  <dl className="space-y-1.5 text-sm">
                    <div>
                      <dt className="sr-only">Cliente</dt>
                      <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                        {cita.cliente.nombre}
                      </dd>
                    </div>
                    <div>
                      <dt className="sr-only">Correo</dt>
                      <dd className="text-xs text-zinc-500 dark:text-zinc-400">
                        {cita.cliente.correo}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <dt className="text-zinc-500 dark:text-zinc-400">
                        Teléfono
                      </dt>
                      <dd className="font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                        {cita.cliente.telefono}
                      </dd>
                    </div>
                  </dl>

                  <div className="border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                    <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Avisos
                    </p>
                    <NotificationStatusList
                      notificaciones={cita.notificaciones}
                      aceptaAvisos={cita.cliente.acepta_avisos}
                    />
                  </div>

                  <div className="border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                    <AppointmentActions
                      cita={cita}
                      onMarcarAtendida={onMarcarAtendida}
                      onSolicitarReagendar={onSolicitarReagendar}
                      onSolicitarCancelar={onSolicitarCancelar}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
