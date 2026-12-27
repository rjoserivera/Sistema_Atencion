'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { Alert } from '@/components/ui';
import { ahoraEnSantiago, sumarDias } from '@/lib/fechas';
import { AdminShell, type SeccionPanel, type SubfiltroAgenda } from './AdminShell';
import {
  CancelAppointmentModal,
  RescheduleAppointmentModal,
} from './AppointmentActionModals';
import { AppointmentsFilters } from './AppointmentsFilters';
import { AppointmentsList } from './AppointmentsList';
import { CambiarClaveModal } from './CambiarClaveModal';
import { ClientesHistorialSection } from './ClientesHistorialSection';
import { DailySummaryCards } from './DailySummaryCards';
import { EquipoRolesSection } from './EquipoRolesSection';
import { NuevaCitaModal } from './NuevaCitaModal';
import {
  type CitaPanelItem,
  type FiltroEstado,
  type FiltroFecha,
  type FiltrosPanel,
  calcularResumenDelDia,
  construirRangoUtcDesdeChile,
  formatearFechaLargaISO,
  obtenerFechaChileISO,
} from './mockData';

export interface AdminPanelClientProps {
  citasIniciales: readonly CitaPanelItem[];
}

const TITULO_TARJETA_TOTAL: Record<FiltroFecha, string> = {
  hoy: 'Citas de hoy',
  manana: 'Citas de mañana',
  personalizada: 'Citas del día',
  todas: 'Citas de hoy',
};

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizarTelefono(valor: string): string {
  return valor.replace(/[\s\-()]/g, '').toLowerCase();
}

export function AdminPanelClient({ citasIniciales }: AdminPanelClientProps) {
  const router = useRouter();
  const [hoyISO] = useState(() => ahoraEnSantiago().fecha);
  const mananaISO = useMemo(() => sumarDias(hoyISO, 1), [hoyISO]);

  const filtrosIniciales = useMemo<FiltrosPanel>(
    () => ({
      fecha: 'todas',
      fechaPersonalizada: hoyISO,
      estado: 'todas',
      busqueda: '',
    }),
    [hoyISO],
  );

  const [seccion, setSeccion] = useState<SeccionPanel>('agenda');
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [citas, setCitas] = useState<CitaPanelItem[]>(() => [...citasIniciales]);
  const [filtros, setFiltros] = useState<FiltrosPanel>(filtrosIniciales);
  const [citaACancelar, setCitaACancelar] = useState<CitaPanelItem | null>(null);
  const [citaAReagendar, setCitaAReagendar] = useState<CitaPanelItem | null>(null);
  const [reenviandoId, setReenviandoId] = useState<string | null>(null);
  const [modalMiClave, setModalMiClave] = useState(false);
  const [modalNuevaCita, setModalNuevaCita] = useState(false);
  const [prefillNuevaCita, setPrefillNuevaCita] = useState<{
    nombre?: string;
    telefono?: string;
    correo?: string;
    aceptaAvisos?: boolean;
  } | null>(null);
  const [avisoAccion, setAvisoAccion] = useState<{
    tipo: 'success' | 'danger' | 'warning';
    texto: string;
  } | null>(null);

  const [usuario, setUsuario] = useState<{
    nombre: string;
    correo: string;
    rol: string;
  }>({
    nombre: 'Administrador',
    correo: '',
    rol: 'administrador',
  });

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        const user = data.user;
        if (!user) return;
        setUsuario({
          nombre:
            (user.user_metadata?.nombre as string | undefined)?.trim() ||
            user.email?.split('@')[0] ||
            'Administrador',
          correo: user.email ?? '',
          rol:
            (user.user_metadata?.rol as string | undefined) ||
            (user.app_metadata?.rol as string | undefined) ||
            'administrador',
        });
      })
      .catch(() => {
        // Mantener valores por defecto si falla la lectura de sesión
      });
  }, []);

  const fechaActivaISO = useMemo(() => {
    switch (filtros.fecha) {
      case 'hoy':
        return hoyISO;
      case 'manana':
        return mananaISO;
      case 'personalizada':
        return filtros.fechaPersonalizada || hoyISO;
      case 'todas':
        return null;
    }
  }, [filtros.fecha, filtros.fechaPersonalizada, hoyISO, mananaISO]);

  const resumenDelDia = useMemo(
    () => calcularResumenDelDia(citas, fechaActivaISO ?? hoyISO),
    [citas, fechaActivaISO, hoyISO],
  );

  const citasFiltradas = useMemo(() => {
    const q = normalizarTexto(filtros.busqueda);
    const qTel = normalizarTelefono(filtros.busqueda);

    return citas
      .filter((cita) => {
        if (fechaActivaISO && obtenerFechaChileISO(cita.inicio) !== fechaActivaISO) {
          return false;
        }
        if (filtros.estado !== 'todas' && cita.estado !== filtros.estado) {
          return false;
        }
        if (q) {
          const coincideNombre = normalizarTexto(cita.cliente.nombre).includes(q);
          const coincideCorreo = normalizarTexto(cita.cliente.correo).includes(q);
          const coincideTelefono =
            qTel.length > 0 && normalizarTelefono(cita.cliente.telefono).includes(qTel);
          if (!coincideNombre && !coincideCorreo && !coincideTelefono) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  }, [citas, fechaActivaISO, filtros.estado, filtros.busqueda]);

  const tituloAgenda = useMemo(() => {
    if (!fechaActivaISO) return 'Todas las citas agendadas';
    return `Agenda · ${formatearFechaLargaISO(fechaActivaISO)}`;
  }, [fechaActivaISO]);

  const subfiltroAgenda: SubfiltroAgenda = useMemo(() => {
    if (filtros.fecha === 'hoy' && filtros.estado === 'todas') return 'hoy';
    if (filtros.estado === 'confirmada') return 'confirmada';
    if (filtros.estado === 'atendida') return 'atendida';
    if (filtros.estado === 'cancelada') return 'cancelada';
    return 'todas';
  }, [filtros.fecha, filtros.estado]);

  function handleSeleccionarSubfiltroAgenda(sub: SubfiltroAgenda) {
    setSeccion('agenda');
    if (sub === 'hoy') {
      setFiltros((prev) => ({
        ...prev,
        fecha: 'hoy',
        fechaPersonalizada: hoyISO,
        estado: 'todas',
      }));
    } else if (sub === 'todas') {
      setFiltros((prev) => ({ ...prev, fecha: 'todas', estado: 'todas' }));
    } else {
      setFiltros((prev) => ({ ...prev, fecha: 'todas', estado: sub }));
    }
  }

  function handleSeleccionarFechaDesdeNavbar(fechaISO: string) {
    setSeccion('agenda');
    setFiltros((prev) => ({
      ...prev,
      fecha: fechaISO === hoyISO ? 'hoy' : 'personalizada',
      fechaPersonalizada: fechaISO,
    }));
  }

  function handleSeleccionarEstadoDesdeTarjeta(nuevoEstado: FiltroEstado) {
    setFiltros((prev) => ({
      ...prev,
      estado: nuevoEstado,
    }));
  }

  function handleVerHistorialCliente(termino: string) {
    setBusquedaCliente(termino);
    setSeccion('clientes');
  }

  function handleAbrirNuevaCita(prefill?: {
    nombre?: string;
    telefono?: string;
    correo?: string;
    aceptaAvisos?: boolean;
  }) {
    setPrefillNuevaCita(prefill ?? null);
    setModalNuevaCita(true);
  }

  async function handleMarcarAtendida(cita: CitaPanelItem) {
    const res = await fetch(`/api/admin/citas/${cita.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'atendida' }),
    });
    if (!res.ok) {
      setAvisoAccion({
        tipo: 'danger',
        texto: 'Error al marcar la cita como atendida. Intenta de nuevo.',
      });
      return;
    }
    setCitas((prev) =>
      prev.map((item) =>
        item.id === cita.id ? { ...item, estado: 'atendida' } : item,
      ),
    );
    setAvisoAccion({
      tipo: 'success',
      texto: `Cita de ${cita.cliente.nombre} marcada como atendida. Puedes agendarle una nueva hora cuando lo necesites.`,
    });
  }

  async function handleConfirmarCancelacion(citaId: string) {
    const objetivo = citas.find((item) => item.id === citaId);
    const res = await fetch(`/api/admin/citas/${citaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'cancelar' }),
    });
    if (!res.ok) {
      setAvisoAccion({
        tipo: 'danger',
        texto: 'Error al cancelar la cita. Intenta de nuevo.',
      });
      setCitaACancelar(null);
      return;
    }
    setCitas((prev) =>
      prev.map((item) =>
        item.id === citaId ? { ...item, estado: 'cancelada' } : item,
      ),
    );
    setCitaACancelar(null);
    if (objetivo) {
      setAvisoAccion({
        tipo: 'success',
        texto: `Cita de ${objetivo.cliente.nombre} cancelada; el bloque quedó libre.`,
      });
    }
  }

  async function handleConfirmarReagendamiento(
    citaId: string,
    nuevaFechaISO: string,
    nuevaHoraCL: string,
  ) {
    const objetivo = citas.find((item) => item.id === citaId);
    const res = await fetch(`/api/admin/citas/${citaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accion: 'reagendar',
        fecha: nuevaFechaISO,
        hora: nuevaHoraCL,
      }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      const msg =
        data.error === 'hora ocupada'
          ? 'Ese horario ya está ocupado.'
          : 'Error al reagendar. Intenta de nuevo.';
      setAvisoAccion({ tipo: 'danger', texto: msg });
      setCitaAReagendar(null);
      return;
    }
    const { inicio, fin } = construirRangoUtcDesdeChile(nuevaFechaISO, nuevaHoraCL);
    setCitas((prev) =>
      prev.map((item) => (item.id === citaId ? { ...item, inicio, fin } : item)),
    );
    setCitaAReagendar(null);
    if (objetivo) {
      setAvisoAccion({
        tipo: 'success',
        texto: `Cita de ${objetivo.cliente.nombre} reagendada para el ${nuevaFechaISO} a las ${nuevaHoraCL}.`,
      });
    }
  }

  async function handleReenviarInfo(cita: CitaPanelItem) {
    setReenviandoId(cita.id);
    try {
      const res = await fetch(`/api/admin/citas/${cita.id}/reenviar`, {
        method: 'POST',
      });
      const data = (await res.json()) as {
        estado?: 'enviado' | 'pendiente' | 'fallido';
        detalleError?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setAvisoAccion({
          tipo: 'danger',
          texto: data.error ?? 'No se pudo reenviar el correo de confirmación.',
        });
        return;
      }

      if (data.estado === 'enviado') {
        setAvisoAccion({
          tipo: 'success',
          texto: `Confirmación reenviada a ${cita.cliente.correo}.`,
        });
      } else if (data.estado === 'pendiente') {
        setAvisoAccion({
          tipo: 'warning',
          texto:
            'Reenvío registrado como pendiente (falta configurar RESEND_API_KEY / EMAIL_FROM).',
        });
      } else {
        setAvisoAccion({
          tipo: 'danger',
          texto: data.detalleError ?? 'El envío del correo falló.',
        });
      }
    } catch {
      setAvisoAccion({
        tipo: 'danger',
        texto: 'Error de conexión al reenviar la información.',
      });
    } finally {
      setReenviandoId(null);
    }
  }

  async function handleCerrarSesion() {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  return (
    <AdminShell
      seccionActiva={seccion}
      onCambiarSeccion={(s) => {
        if (s !== 'clientes') setBusquedaCliente('');
        setSeccion(s);
      }}
      subfiltroAgenda={subfiltroAgenda}
      onSeleccionarSubfiltroAgenda={handleSeleccionarSubfiltroAgenda}
      usuarioNombre={usuario.nombre}
      usuarioCorreo={usuario.correo}
      usuarioRol={usuario.rol}
      fechaSeleccionadaISO={fechaActivaISO ?? hoyISO}
      onSeleccionarFecha={handleSeleccionarFechaDesdeNavbar}
      onAbrirNuevaCita={() => handleAbrirNuevaCita()}
      enVivo
      onCambiarMiClave={() => setModalMiClave(true)}
      onLogout={() => void handleCerrarSesion()}
    >
      {avisoAccion && (
        <Alert variant={avisoAccion.tipo}>
          <div className="flex items-center justify-between gap-3">
            <span>{avisoAccion.texto}</span>
            <button
              type="button"
              onClick={() => setAvisoAccion(null)}
              className="shrink-0 text-xs font-semibold underline hover:no-underline"
            >
              Cerrar
            </button>
          </div>
        </Alert>
      )}

      {seccion === 'agenda' ? (
        <>
          <DailySummaryCards
            resumen={resumenDelDia}
            estadoActivo={filtros.estado}
            tituloTotal={TITULO_TARJETA_TOTAL[filtros.fecha]}
            onSelectEstado={handleSeleccionarEstadoDesdeTarjeta}
          />

          <AppointmentsFilters
            filtros={filtros}
            totalResultados={citasFiltradas.length}
            onChange={setFiltros}
            onReset={() => setFiltros(filtrosIniciales)}
          />

          <AppointmentsList
            citas={citasFiltradas}
            titulo={tituloAgenda}
            mensajeVacio="No se encontraron citas con los filtros o búsqueda ingresados."
            reenviandoId={reenviandoId}
            onMarcarAtendida={(cita) => void handleMarcarAtendida(cita)}
            onSolicitarReagendar={setCitaAReagendar}
            onSolicitarCancelar={setCitaACancelar}
            onReenviarInfo={(cita) => void handleReenviarInfo(cita)}
            onAgendarNueva={(cita) =>
              handleAbrirNuevaCita({
                nombre: cita.cliente.nombre,
                telefono: cita.cliente.telefono,
                correo: cita.cliente.correo,
                aceptaAvisos: cita.cliente.acepta_avisos,
              })
            }
            onVerHistorialCliente={handleVerHistorialCliente}
          />
        </>
      ) : seccion === 'clientes' ? (
        <ClientesHistorialSection
          key={busquedaCliente}
          citas={citas}
          busquedaInicial={busquedaCliente}
          reenviandoId={reenviandoId}
          onAgendarParaCliente={(cli) => handleAbrirNuevaCita(cli)}
          onCancelarCita={setCitaACancelar}
          onReagendarCita={setCitaAReagendar}
          onReenviarInfo={(cita) => void handleReenviarInfo(cita)}
        />
      ) : (
        <EquipoRolesSection />
      )}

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

      {modalMiClave && (
        <CambiarClaveModal
          onCerrar={() => setModalMiClave(false)}
          onExito={(texto) => setAvisoAccion({ tipo: 'success', texto })}
        />
      )}

      {modalNuevaCita && (
        <NuevaCitaModal
          prefill={prefillNuevaCita}
          onCerrar={() => {
            setModalNuevaCita(false);
            setPrefillNuevaCita(null);
          }}
          onCreada={(nuevaCita, mensaje) => {
            setCitas((prev) => [...prev, nuevaCita]);
            setAvisoAccion({ tipo: 'success', texto: mensaje });
          }}
        />
      )}
    </AdminShell>
  );
}
