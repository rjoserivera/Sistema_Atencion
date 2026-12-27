'use client';

import { useMemo, useState } from 'react';
import {
  CalendarPlus,
  History,
  Mail,
  Phone,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader } from '@/components/ui';
import { CitaStatusBadge } from './CitaStatusBadge';
import {
  type CitaPanelItem,
  formatearFechaCortaChile,
  formatearRangoHoraChile,
} from './mockData';

export interface ClienteResumen {
  id: string;
  nombre: string;
  telefono: string;
  correo: string;
  aceptaAvisos: boolean;
  comparteContacto: boolean;
  citas: CitaPanelItem[];
  confirmadas: number;
  atendidas: number;
  canceladas: number;
}

export interface ClientesHistorialSectionProps {
  citas: readonly CitaPanelItem[];
  busquedaInicial?: string;
  reenviandoId?: string | null;
  onAgendarParaCliente: (cliente: {
    nombre: string;
    telefono: string;
    correo: string;
    aceptaAvisos: boolean;
  }) => void;
  onCancelarCita: (cita: CitaPanelItem) => void;
  onReagendarCita: (cita: CitaPanelItem) => void;
  onReenviarInfo: (cita: CitaPanelItem) => void;
}

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizarTel(texto: string): string {
  return texto.replace(/[\s\-()]/g, '').toLowerCase();
}

/**
 * Clave fonética simple en español para agrupar variaciones de escritura
 * del mismo nombre/apellido (ej. "Muñoz" == "Muños", "Sofía" == "Sofia"),
 * manteniendo separadas a distintas personas que comparten teléfono/correo
 * (ej. "Andrea Muñoz" vs. "Camila Muñoz").
 */
function claveFoneticaNombre(nombre: string): string {
  return normalizar(nombre)
    .replace(/c(?=[ei])/g, 's')
    .replace(/z/g, 's')
    .replace(/v/g, 'b')
    .replace(/ll/g, 'y')
    .replace(/qu/g, 'k')
    .replace(/h/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function ClientesHistorialSection({
  citas,
  busquedaInicial = '',
  reenviandoId = null,
  onAgendarParaCliente,
  onCancelarCita,
  onReagendarCita,
  onReenviarInfo,
}: ClientesHistorialSectionProps) {
  const [busqueda, setBusqueda] = useState(busquedaInicial);
  const [clienteSeleccionadoId, setClienteSeleccionadoId] = useState<string | null>(
    null,
  );

  const clientes = useMemo<ClienteResumen[]>(() => {
    const mapa = new Map<string, ClienteResumen>();
    const personasPorContacto = new Map<string, Set<string>>();

    for (const cita of citas) {
      const telNorm = normalizarTel(cita.cliente.telefono);
      const correoNorm = normalizar(cita.cliente.correo);
      const contactoKey = telNorm || correoNorm || cita.cliente.id;
      const nombreKey = claveFoneticaNombre(cita.cliente.nombre);
      const clavePersona = `${contactoKey}::${nombreKey}`;

      if (!personasPorContacto.has(contactoKey)) {
        personasPorContacto.set(contactoKey, new Set());
      }
      personasPorContacto.get(contactoKey)!.add(clavePersona);

      let actual = mapa.get(clavePersona);
      if (!actual) {
        actual = {
          id: clavePersona,
          nombre: cita.cliente.nombre,
          telefono: cita.cliente.telefono,
          correo: cita.cliente.correo,
          aceptaAvisos: cita.cliente.acepta_avisos,
          comparteContacto: false,
          citas: [],
          confirmadas: 0,
          atendidas: 0,
          canceladas: 0,
        };
        mapa.set(clavePersona, actual);
      }

      actual.citas.push(cita);
      if (cita.estado === 'confirmada') actual.confirmadas += 1;
      else if (cita.estado === 'atendida') actual.atendidas += 1;
      else actual.canceladas += 1;
    }

    const lista = Array.from(mapa.values()).map((c) => {
      const contactoKey = normalizarTel(c.telefono) || normalizar(c.correo);
      const cantidadEnContacto = personasPorContacto.get(contactoKey)?.size ?? 1;
      return {
        ...c,
        comparteContacto: cantidadEnContacto > 1,
        citas: [...c.citas].sort((a, b) => b.inicio.localeCompare(a.inicio)),
      };
    });

    return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [citas]);

  const clientesFiltrados = useMemo(() => {
    const q = normalizar(busqueda);
    const qTel = normalizarTel(busqueda);
    if (!q) return clientes;

    return clientes.filter((c) => {
      const enNombre = normalizar(c.nombre).includes(q);
      const enCorreo = normalizar(c.correo).includes(q);
      const enTel = qTel.length > 0 && normalizarTel(c.telefono).includes(qTel);
      return enNombre || enCorreo || enTel;
    });
  }, [clientes, busqueda]);

  const clienteActivo = useMemo(() => {
    if (clienteSeleccionadoId) {
      const encontrado = clientesFiltrados.find(
        (c) => c.id === clienteSeleccionadoId,
      );
      if (encontrado) return encontrado;
    }
    return clientesFiltrados[0] ?? null;
  }, [clientesFiltrados, clienteSeleccionadoId]);

  return (
    <div className="space-y-5">
      {/* Buscador por teléfono, correo o nombre */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar historial por teléfono (+56 9…), correo o nombre"
              className="h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] pr-4 pl-10 text-sm font-medium text-[#121316] placeholder:text-slate-400 outline-none transition-colors focus:border-[#0891B2] focus:bg-white focus:ring-2 focus:ring-[#00D2D3]/20 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#00D2D3]"
            />
          </div>
          <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-zinc-400">
            {clientesFiltrados.length}{' '}
            {clientesFiltrados.length === 1 ? 'cliente' : 'clientes'}
          </span>
        </div>
      </Card>

      {clientesFiltrados.length === 0 ? (
        <Card className="py-12 text-center">
          <History className="mx-auto h-8 w-8 text-slate-300 dark:text-zinc-600" />
          <p className="mt-3 text-sm font-semibold text-[#121316] dark:text-zinc-200">
            No se encontraron clientes con esa búsqueda
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Prueba con otro número de teléfono, correo o nombre.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Lista izquierda de clientes */}
          <Card padded={false} className="overflow-hidden lg:col-span-4">
            <div className="border-b border-slate-200 px-4 py-3 dark:border-white/[0.07]">
              <p className="font-mono text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-zinc-400">
                Resultados
              </p>
            </div>
            <ul className="max-h-[520px] divide-y divide-slate-200 overflow-y-auto dark:divide-white/[0.06]">
              {clientesFiltrados.map((cliente) => {
                const seleccionado = clienteActivo?.id === cliente.id;
                return (
                  <li key={cliente.id}>
                    <button
                      type="button"
                      onClick={() => setClienteSeleccionadoId(cliente.id)}
                      className={`flex w-full flex-col gap-1 px-4 py-3.5 text-left transition-colors ${
                        seleccionado
                          ? 'bg-[#121316] text-white dark:bg-[#00D2D3]/15 dark:text-[#5CE8E9]'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {cliente.nombre}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                            seleccionado
                              ? 'bg-[#00D2D3] text-[#121316]'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {cliente.citas.length}
                        </span>
                      </div>
                      {cliente.comparteContacto && (
                        <span
                          className={`w-fit rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                            seleccionado
                              ? 'bg-white/15 text-[#5CE8E9]'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                          }`}
                        >
                          Comparte contacto
                        </span>
                      )}
                      <span
                        className={`truncate text-xs ${
                          seleccionado
                            ? 'text-neutral-300 dark:text-[#5CE8E9]/80'
                            : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        {cliente.telefono}
                      </span>
                      <span
                        className={`truncate text-[11px] ${
                          seleccionado
                            ? 'text-neutral-400 dark:text-zinc-300'
                            : 'text-slate-400 dark:text-zinc-500'
                        }`}
                      >
                        {cliente.correo}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* Detalle e historial del cliente seleccionado */}
          {clienteActivo && (
            <Card padded={false} className="overflow-hidden lg:col-span-8">
              <div className="border-b border-slate-200 p-5 sm:px-6 dark:border-white/[0.07]">
                <CardHeader
                  title={clienteActivo.nombre}
                  description={
                    <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#00D2D3]" />
                        {clienteActivo.telefono}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#00D2D3]" />
                        {clienteActivo.correo}
                      </span>
                    </span>
                  }
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<CalendarPlus className="h-4 w-4" />}
                      onClick={() =>
                        onAgendarParaCliente({
                          nombre: clienteActivo.nombre,
                          telefono: clienteActivo.telefono,
                          correo: clienteActivo.correo,
                          aceptaAvisos: clienteActivo.aceptaAvisos,
                        })
                      }
                    >
                      Agendar nueva hora
                    </Button>
                  }
                />

                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="info" dot>
                    {clienteActivo.confirmadas} confirmada
                    {clienteActivo.confirmadas === 1 ? '' : 's'}
                  </Badge>
                  <Badge variant="success" dot>
                    {clienteActivo.atendidas} atendida
                    {clienteActivo.atendidas === 1 ? '' : 's'}
                  </Badge>
                  <Badge variant="danger" dot>
                    {clienteActivo.canceladas} cancelada
                    {clienteActivo.canceladas === 1 ? '' : 's'}
                  </Badge>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {clienteActivo.citas.map((cita) => (
                  <div
                    key={cita.id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#121316] tabular-nums dark:text-zinc-100">
                          {formatearFechaCortaChile(cita.inicio)} ·{' '}
                          {formatearRangoHoraChile(cita.inicio, cita.fin)}
                        </p>
                        <CitaStatusBadge estado={cita.estado} />
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                        Enlace: /cita/{cita.token_gestion}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {cita.estado === 'confirmada' && (
                        <>
                          <button
                            type="button"
                            disabled={reenviandoId === cita.id}
                            onClick={() => onReenviarInfo(cita)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#00D2D3]/40 bg-[#00D2D3]/10 px-2.5 py-1.5 text-xs font-semibold text-[#0891B2] hover:bg-[#00D2D3]/20 disabled:opacity-60 dark:text-[#5CE8E9]"
                          >
                            <Send className="h-3 w-3" />
                            Reenviar
                          </button>
                          <button
                            type="button"
                            onClick={() => onReagendarCita(cita)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-200"
                          >
                            Reagendar
                          </button>
                          <button
                            type="button"
                            onClick={() => onCancelarCita(cita)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
                          >
                            <XCircle className="h-3 w-3" />
                            Cancelar
                          </button>
                        </>
                      )}

                      {cita.estado === 'atendida' && (
                        <button
                          type="button"
                          onClick={() =>
                            onAgendarParaCliente({
                              nombre: clienteActivo.nombre,
                              telefono: clienteActivo.telefono,
                              correo: clienteActivo.correo,
                              aceptaAvisos: clienteActivo.aceptaAvisos,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#00D2D3]/40 bg-[#00D2D3]/10 px-2.5 py-1.5 text-xs font-semibold text-[#0891B2] hover:bg-[#00D2D3]/20 dark:text-[#5CE8E9]"
                        >
                          <CalendarPlus className="h-3 w-3" />
                          Agendar otra hora
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
