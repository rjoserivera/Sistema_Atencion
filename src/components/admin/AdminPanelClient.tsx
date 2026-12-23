'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { AdminHeader } from './AdminHeader';
import {
  CancelAppointmentModal,
  RescheduleAppointmentModal,
} from './AppointmentActionModals';
import { AppointmentsFilters } from './AppointmentsFilters';
import { AppointmentsList } from './AppointmentsList';
import { DailySummaryCards } from './DailySummaryCards';
import {
  type CitaPanelItem,
  FECHA_PANEL_LABEL,
  FECHA_PANEL_MOCK,
  type FiltroEstado,
  type FiltroFecha,
  type FiltrosPanel,
  calcularResumenDelDia,
  construirRangoUtcDesdeChile,
  filtrarCitasPanel,
  formatearFechaLargaISO,
  resolverFechaFiltro,
} from './mockData';

export interface AdminPanelClientProps {
  citasIniciales: readonly CitaPanelItem[];
}

const FILTROS_INICIALES: FiltrosPanel = {
  fecha: 'hoy',
  fechaPersonalizada: FECHA_PANEL_MOCK,
  estado: 'todas',
  busqueda: '',
};

const TITULO_TARJETA_TOTAL: Record<FiltroFecha, string> = {
  hoy: 'Citas de hoy',
  manana: 'Citas de mañana',
  personalizada: 'Citas del día',
  todas: 'Citas de hoy',
};

/**
 * Contenedor interactivo del panel administrativo (M06).
 * Coordina filtros visuales (3.B3) y acciones locales simuladas sobre las citas (3.B4).
 */
export function AdminPanelClient({ citasIniciales }: AdminPanelClientProps) {
  const router = useRouter();
  const [citas, setCitas] = useState<CitaPanelItem[]>(() => [...citasIniciales]);
  const [filtros, setFiltros] = useState<FiltrosPanel>(FILTROS_INICIALES);
  const [citaACancelar, setCitaACancelar] = useState<CitaPanelItem | null>(
    null
  );
  const [citaAReagendar, setCitaAReagendar] = useState<CitaPanelItem | null>(
    null
  );
  const [avisoAccion, setAvisoAccion] = useState<string | null>(null);

  const fechaActivaISO = useMemo(
    () => resolverFechaFiltro(filtros.fecha, filtros.fechaPersonalizada),
    [filtros.fecha, filtros.fechaPersonalizada]
  );

  const resumenDelDia = useMemo(
    () => calcularResumenDelDia(citas, fechaActivaISO ?? FECHA_PANEL_MOCK),
    [citas, fechaActivaISO]
  );

  const citasFiltradas = useMemo(
    () => filtrarCitasPanel(citas, filtros),
    [citas, filtros]
  );

  const tituloAgenda = useMemo(() => {
    if (!fechaActivaISO) return 'Todas las citas agendadas';
    return `Agenda · ${formatearFechaLargaISO(fechaActivaISO)}`;
  }, [fechaActivaISO]);

  function handleSeleccionarEstadoDesdeTarjeta(nuevoEstado: FiltroEstado) {
    setFiltros((prev) => ({
      ...prev,
      fecha: prev.fecha === 'todas' ? 'hoy' : prev.fecha,
      estado: nuevoEstado,
    }));
  }

  async function handleMarcarAtendida(cita: CitaPanelItem) {
    const res = await fetch(`/api/admin/citas/${cita.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'atendida' }),
    });
    if (!res.ok) {
      setAvisoAccion('Error al marcar la cita como atendida. Intenta de nuevo.');
      return;
    }
    setCitas((prev) =>
      prev.map((item) =>
        item.id === cita.id ? { ...item, estado: 'atendida' } : item
      )
    );
    setAvisoAccion(`Cita de ${cita.cliente.nombre} marcada como atendida.`);
  }

  async function handleConfirmarCancelacion(citaId: string) {
    const objetivo = citas.find((item) => item.id === citaId);
    const res = await fetch(`/api/admin/citas/${citaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'cancelar' }),
    });
    if (!res.ok) {
      setAvisoAccion('Error al cancelar la cita. Intenta de nuevo.');
      setCitaACancelar(null);
      return;
    }
    setCitas((prev) =>
      prev.map((item) =>
        item.id === citaId ? { ...item, estado: 'cancelada' } : item
      )
    );
    setCitaACancelar(null);
    if (objetivo) {
      setAvisoAccion(`Cita de ${objetivo.cliente.nombre} cancelada; el bloque quedó libre.`);
    }
  }

  async function handleConfirmarReagendamiento(
    citaId: string,
    nuevaFechaISO: string,
    nuevaHoraCL: string
  ) {
    const objetivo = citas.find((item) => item.id === citaId);
    const res = await fetch(`/api/admin/citas/${citaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'reagendar', fecha: nuevaFechaISO, hora: nuevaHoraCL }),
    });
    if (!res.ok) {
      const data = await res.json() as { error?: string };
      const msg = data.error === 'hora ocupada' ? 'Ese horario ya está ocupado.' : 'Error al reagendar. Intenta de nuevo.';
      setAvisoAccion(msg);
      setCitaAReagendar(null);
      return;
    }
    const { inicio, fin } = construirRangoUtcDesdeChile(nuevaFechaISO, nuevaHoraCL);
    setCitas((prev) =>
      prev.map((item) =>
        item.id === citaId ? { ...item, inicio, fin } : item
      )
    );
    setCitaAReagendar(null);
    if (objetivo) {
      setAvisoAccion(`Cita de ${objetivo.cliente.nombre} reagendada para el ${nuevaFechaISO} a las ${nuevaHoraCL}.`);
    }
  }

  async function handleCerrarSesion() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <AdminHeader
        fechaLabel={FECHA_PANEL_LABEL}
        enVivo
        onLogout={handleCerrarSesion}
      />

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <DailySummaryCards
          resumen={resumenDelDia}
          estadoActivo={filtros.fecha === 'todas' ? 'todas' : filtros.estado}
          tituloTotal={TITULO_TARJETA_TOTAL[filtros.fecha]}
          onSelectEstado={handleSeleccionarEstadoDesdeTarjeta}
        />

        {avisoAccion && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            <p>{avisoAccion}</p>
            <button
              type="button"
              onClick={() => setAvisoAccion(null)}
              className="shrink-0 text-xs font-medium underline hover:no-underline"
            >
              Cerrar
            </button>
          </div>
        )}

        <AppointmentsFilters
          filtros={filtros}
          totalResultados={citasFiltradas.length}
          onChange={setFiltros}
          onReset={() => setFiltros(FILTROS_INICIALES)}
        />

        <AppointmentsList
          citas={citasFiltradas}
          titulo={tituloAgenda}
          mensajeVacio="No se encontraron citas con los filtros o búsqueda ingresados."
          onMarcarAtendida={handleMarcarAtendida}
          onSolicitarReagendar={setCitaAReagendar}
          onSolicitarCancelar={setCitaACancelar}
        />
      </main>

      {citaACancelar && (
        <CancelAppointmentModal
          cita={citaACancelar}
          onConfirmar={handleConfirmarCancelacion}
          onCerrar={() => setCitaACancelar(null)}
        />
      )}

      {citaAReagendar && (
        <RescheduleAppointmentModal
          cita={citaAReagendar}
          citasExistentes={citas}
          onConfirmar={handleConfirmarReagendamiento}
          onCerrar={() => setCitaAReagendar(null)}
        />
      )}
    </div>
  );
}
