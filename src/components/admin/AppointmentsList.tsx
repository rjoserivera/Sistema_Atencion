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
  reenviandoId?: string | null;
  onMarcarAtendida: (cita: CitaPanelItem) => void;
  onSolicitarReagendar: (cita: CitaPanelItem) => void;
  onSolicitarCancelar: (cita: CitaPanelItem) => void;
  onReenviarInfo: (cita: CitaPanelItem) => void;
  onAgendarNueva: (cita: CitaPanelItem) => void;
  onVerHistorialCliente: (termino: string) => void;
}

export function AppointmentsList({
  citas,
  titulo = 'Citas agendadas',
  mensajeVacio = 'No hay citas registradas para la vista actual.',
  reenviandoId = null,
  onMarcarAtendida,
  onSolicitarReagendar,
  onSolicitarCancelar,
  onReenviarInfo,
  onAgendarNueva,
  onVerHistorialCliente,
}: AppointmentsListProps) {
  return (
    <section
      aria-label={titulo}
      className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#111113]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 dark:border-white/[0.07] sm:px-6">
        <h2 className="text-base font-bold tracking-tight text-[#121316] dark:text-zinc-50">
          {titulo}
        </h2>
        <span className="rounded-full border border-slate-200 bg-[#FAFAFA] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-300">
          {citas.length} {citas.length === 1 ? 'cita' : 'citas'}
        </span>
      </div>

      {citas.length === 0 ? (
        <div className="px-4 py-12 text-center sm:px-6">
          <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">
            {mensajeVacio}
          </p>
        </div>
      ) : (
        <>
          {/* Vista escritorio: tabla */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#FAFAFA] text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-zinc-400">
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
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {citas.map((cita) => {
                  const rangoHora = formatearRangoHoraChile(cita.inicio, cita.fin);
                  const fechaCorta = formatearFechaCortaChile(cita.inicio);

                  return (
                    <tr
                      key={cita.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-5 py-4 align-top">
                        <p className="font-semibold tabular-nums text-[#121316] dark:text-zinc-100">
                          {rangoHora}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                          {fechaCorta}
                        </p>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <button
                          type="button"
                          onClick={() =>
                            onVerHistorialCliente(
                              cita.cliente.telefono || cita.cliente.correo,
                            )
                          }
                          title="Ver historial de citas de este cliente"
                          className="text-left group"
                        >
                          <p className="font-semibold text-[#121316] group-hover:text-[#0891B2] group-hover:underline dark:text-zinc-100 dark:group-hover:text-[#5CE8E9]">
                            {cita.cliente.nombre}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                            {cita.cliente.correo}
                          </p>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 align-top tabular-nums text-slate-700 dark:text-zinc-300">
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
                          reenviando={reenviandoId === cita.id}
                          onMarcarAtendida={onMarcarAtendida}
                          onSolicitarReagendar={onSolicitarReagendar}
                          onSolicitarCancelar={onSolicitarCancelar}
                          onReenviarInfo={onReenviarInfo}
                          onAgendarNueva={onAgendarNueva}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Vista celular: tarjetas */}
          <div className="divide-y divide-slate-200 dark:divide-white/[0.06] md:hidden">
            {citas.map((cita) => {
              const rangoHora = formatearRangoHoraChile(cita.inicio, cita.fin);
              const fechaCorta = formatearFechaCortaChile(cita.inicio);

              return (
                <article key={cita.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold tabular-nums text-[#121316] dark:text-zinc-100">
                        {rangoHora}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {fechaCorta}
                      </p>
                    </div>
                    <CitaStatusBadge estado={cita.estado} />
                  </div>

                  <div className="space-y-1 text-sm">
                    <button
                      type="button"
                      onClick={() =>
                        onVerHistorialCliente(
                          cita.cliente.telefono || cita.cliente.correo,
                        )
                      }
                      className="text-left"
                    >
                      <p className="font-semibold text-[#121316] underline-offset-2 hover:underline dark:text-zinc-100">
                        {cita.cliente.nombre}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {cita.cliente.correo}
                      </p>
                    </button>
                    <p className="pt-0.5 text-xs font-medium tabular-nums text-slate-700 dark:text-zinc-300">
                      {cita.cliente.telefono}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-2.5 dark:border-white/[0.06]">
                    <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400">
                      Avisos
                    </p>
                    <NotificationStatusList
                      notificaciones={cita.notificaciones}
                      aceptaAvisos={cita.cliente.acepta_avisos}
                    />
                  </div>

                  <div className="border-t border-slate-100 pt-2.5 dark:border-white/[0.06]">
                    <AppointmentActions
                      cita={cita}
                      reenviando={reenviandoId === cita.id}
                      onMarcarAtendida={onMarcarAtendida}
                      onSolicitarReagendar={onSolicitarReagendar}
                      onSolicitarCancelar={onSolicitarCancelar}
                      onReenviarInfo={onReenviarInfo}
                      onAgendarNueva={onAgendarNueva}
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
