'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserCog,
  Users,
  UserSearch,
  X,
} from 'lucide-react';
import {
  ahoraEnSantiago,
  DIAS_CORTOS_LUNES_PRIMERO,
  NOMBRES_MESES,
  partesFecha,
  semanasDelMes,
  sumarMeses,
  ZONA_HORARIA,
  type MesCalendario,
} from '@/lib/fechas';
import { BrandLogo } from '@/components/ui/BrandLogo';

export type SeccionPanel = 'agenda' | 'clientes' | 'equipo';

export type SubfiltroAgenda = 'todas' | 'hoy' | 'confirmada' | 'atendida' | 'cancelada';

export interface AdminShellProps {
  seccionActiva: SeccionPanel;
  onCambiarSeccion: (seccion: SeccionPanel) => void;
  subfiltroAgenda: SubfiltroAgenda;
  onSeleccionarSubfiltroAgenda: (subfiltro: SubfiltroAgenda) => void;
  usuarioNombre: string;
  usuarioCorreo: string;
  usuarioRol: string;
  fechaSeleccionadaISO: string;
  onSeleccionarFecha: (fechaISO: string) => void;
  onAbrirNuevaCita: () => void;
  enVivo?: boolean;
  onCambiarMiClave: () => void;
  onLogout: () => void;
  children: ReactNode;
}

const SUBMENU_AGENDA: { id: SubfiltroAgenda; label: string; dotClass: string }[] = [
  { id: 'hoy', label: 'Citas de hoy', dotClass: 'bg-[#00D2D3]' },
  { id: 'confirmada', label: 'Confirmadas', dotClass: 'bg-[#0891B2] dark:bg-[#5CE8E9]' },
  { id: 'atendida', label: 'Atendidas', dotClass: 'bg-emerald-500' },
  { id: 'cancelada', label: 'Canceladas', dotClass: 'bg-red-500' },
  { id: 'todas', label: 'Todas las citas', dotClass: 'bg-slate-400' },
];

const NAV_ITEMS: {
  id: SeccionPanel;
  label: string;
  descripcion: string;
  icon: typeof CalendarDays;
}[] = [
  {
    id: 'agenda',
    label: 'Agenda de citas',
    descripcion: 'Reservas, estados y avisos',
    icon: CalendarDays,
  },
  {
    id: 'clientes',
    label: 'Clientes e historial',
    descripcion: 'Buscar por teléfono o correo',
    icon: UserSearch,
  },
  {
    id: 'equipo',
    label: 'Equipo y roles',
    descripcion: 'Usuarios, accesos y claves',
    icon: Users,
  },
];

function RelojYCalendario({
  fechaSeleccionadaISO,
  onSeleccionarFecha,
}: {
  fechaSeleccionadaISO: string;
  onSeleccionarFecha: (fechaISO: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [horaTexto, setHoraTexto] = useState<string>('--:--');
  const [fechaHoyTexto, setFechaHoyTexto] = useState<string>('');
  const [hoyISO, setHoyISO] = useState<string>('');
  const [mesVisible, setMesVisible] = useState<MesCalendario>(() => {
    const p = partesFecha(fechaSeleccionadaISO);
    return { anio: p.anio, mes: p.mes };
  });

  useEffect(() => {
    function actualizarReloj() {
      const ahora = new Date();
      const hora = new Intl.DateTimeFormat('es-CL', {
        timeZone: ZONA_HORARIA,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }).format(ahora);
      const fechaLarga = new Intl.DateTimeFormat('es-CL', {
        timeZone: ZONA_HORARIA,
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }).format(ahora);
      setHoraTexto(hora);
      setFechaHoyTexto(
        fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1).replace(/\./g, ''),
      );
      setHoyISO(ahoraEnSantiago(ahora).fecha);
    }

    actualizarReloj();
    const timer = window.setInterval(actualizarReloj, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierto(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abierto]);

  const semanas = useMemo(() => semanasDelMes(mesVisible), [mesVisible]);
  const etiquetaMes = `${NOMBRES_MESES[mesVisible.mes - 1]} ${mesVisible.anio}`;

  return (
    <div className="relative hidden md:block">
      <button
        type="button"
        onClick={() => {
          const p = partesFecha(fechaSeleccionadaISO || hoyISO || '2026-12-27');
          setMesVisible({ anio: p.anio, mes: p.mes });
          setAbierto((v) => !v);
        }}
        aria-expanded={abierto}
        aria-haspopup="dialog"
        title="Abrir calendario · Hora actual en Chile (America/Santiago)"
        className={`inline-flex h-9 items-center gap-2.5 rounded-full border px-3.5 text-xs transition-colors ${
          abierto
            ? 'border-[#0891B2] bg-[#00D2D3]/10 text-[#0891B2] dark:border-[#00D2D3] dark:text-[#5CE8E9]'
            : 'border-slate-200 bg-[#FAFAFA] text-slate-700 hover:border-slate-300 hover:bg-slate-100/80 dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <CalendarDays className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#00D2D3]" />
          <span>{fechaHoyTexto || 'Calendario'}</span>
        </span>
        <span aria-hidden="true" className="h-3.5 w-px bg-slate-300 dark:bg-white/15" />
        <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#121316] tabular-nums dark:text-zinc-100">
          <Clock className="h-3 w-3 text-slate-400 dark:text-zinc-500" />
          {horaTexto}
        </span>
      </button>

      <AnimatePresence>
        {abierto && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setAbierto(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Calendario de agenda"
              initial={{ opacity: 0, scale: 0.78, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.86, y: -4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              style={{ transformOrigin: 'top center' }}
              className="absolute top-11 left-1/2 z-40 w-[290px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/15 dark:border-white/[0.1] dark:bg-[#111113] dark:shadow-black/60"
            >
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setMesVisible((m) => sumarMeses(m, -1))}
                  aria-label="Mes anterior"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/[0.08] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold capitalize text-[#121316] dark:text-zinc-100">
                  {etiquetaMes}
                </span>
                <button
                  type="button"
                  onClick={() => setMesVisible((m) => sumarMeses(m, 1))}
                  aria-label="Mes siguiente"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/[0.08] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-1.5 grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                {DIAS_CORTOS_LUNES_PRIMERO.map((d, i) => (
                  <span key={`${d}-${i}`} className="py-1">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {semanas.flat().map((fechaCelda, idx) => {
                  if (!fechaCelda) return <span key={`vacio-${idx}`} />;
                  const diaNum = Number(fechaCelda.split('-')[2]);
                  const esHoy = fechaCelda === hoyISO;
                  const esSel = fechaCelda === fechaSeleccionadaISO;
                  return (
                    <button
                      key={fechaCelda}
                      type="button"
                      onClick={() => {
                        onSeleccionarFecha(fechaCelda);
                        setAbierto(false);
                      }}
                      className={`grid h-8 w-full place-items-center rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        esSel
                          ? 'bg-[#121316] text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]'
                          : esHoy
                            ? 'border border-[#00D2D3] bg-[#00D2D3]/10 text-[#0891B2] dark:text-[#5CE8E9]'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      {diaNum}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-white/[0.07]">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Ver agenda del día
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const f = hoyISO || ahoraEnSantiago().fecha;
                    onSeleccionarFecha(f);
                    setAbierto(false);
                  }}
                  className="text-xs font-bold text-[#0891B2] hover:underline dark:text-[#5CE8E9]"
                >
                  Ir a hoy
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AdminShell({
  seccionActiva,
  onCambiarSeccion,
  subfiltroAgenda,
  onSeleccionarSubfiltroAgenda,
  usuarioNombre,
  usuarioCorreo,
  usuarioRol,
  fechaSeleccionadaISO,
  onSeleccionarFecha,
  onAbrirNuevaCita,
  enVivo = true,
  onCambiarMiClave,
  onLogout,
  children,
}: AdminShellProps) {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);
  const [agendaExpandida, setAgendaExpandida] = useState(true);
  const [oscuro, setOscuro] = useState(false);
  const [avisoInactividad, setAvisoInactividad] = useState(false);
  const onLogoutRef = useRef(onLogout);

  useEffect(() => {
    onLogoutRef.current = onLogout;
  }, [onLogout]);

  // Cierre automático por inactividad (15 minutos) para seguridad del panel
  useEffect(() => {
    const TIEMPO_INACTIVIDAD_MS = 15 * 60 * 1000;
    const AVISO_PREVIO_MS = 60 * 1000;
    let avisoTimer: number;
    let logoutTimer: number;

    function reiniciarTemporizador() {
      window.clearTimeout(avisoTimer);
      window.clearTimeout(logoutTimer);
      setAvisoInactividad(false);

      avisoTimer = window.setTimeout(() => {
        setAvisoInactividad(true);
      }, TIEMPO_INACTIVIDAD_MS - AVISO_PREVIO_MS);

      logoutTimer = window.setTimeout(() => {
        onLogoutRef.current();
      }, TIEMPO_INACTIVIDAD_MS);
    }

    const eventos = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    eventos.forEach((ev) =>
      window.addEventListener(ev, reiniciarTemporizador, { passive: true }),
    );
    reiniciarTemporizador();

    return () => {
      window.clearTimeout(avisoTimer);
      window.clearTimeout(logoutTimer);
      eventos.forEach((ev) =>
        window.removeEventListener(ev, reiniciarTemporizador),
      );
    };
  }, []);

  useEffect(() => {
    const guardado = window.localStorage.getItem('agendasimple-tema');
    const prefiereOscuro =
      guardado === 'dark' ||
      (!guardado && window.matchMedia('(prefers-color-scheme: dark)').matches);

    document.documentElement.classList.toggle('dark', prefiereOscuro);
    const frame = requestAnimationFrame(() => setOscuro(prefiereOscuro));
    return () => cancelAnimationFrame(frame);
  }, []);

  function alternarTema() {
    const siguiente = !oscuro;
    setOscuro(siguiente);
    document.documentElement.classList.toggle('dark', siguiente);
    window.localStorage.setItem('agendasimple-tema', siguiente ? 'dark' : 'light');
  }

  const iniciales =
    usuarioNombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'A';

  const tituloSeccion =
    seccionActiva === 'agenda'
      ? 'Agenda de citas'
      : seccionActiva === 'clientes'
        ? 'Clientes e historial'
        : 'Equipo y roles';

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Marca */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-white/[0.07]">
        <Link
          href="/"
          aria-label="Centro Ser - Inicio"
          className="inline-flex items-center"
        >
          <BrandLogo height={28} />
        </Link>
        <button
          type="button"
          onClick={() => setMenuMovilAbierto(false)}
          aria-label="Cerrar menú lateral"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden dark:text-zinc-400 dark:hover:bg-white/[0.06]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Acción rápida */}
      <div className="p-3 pb-1">
        <button
          type="button"
          onClick={() => {
            onAbrirNuevaCita();
            setMenuMovilAbierto(false);
          }}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#00D2D3] text-xs font-bold text-[#121316] transition-colors hover:bg-[#0891B2] hover:text-white"
        >
          <CalendarPlus className="h-4 w-4" />
          Nueva cita
        </button>
      </div>

      {/* Navegación principal */}
      <nav aria-label="Menú administrativo" className="flex-1 space-y-1 p-3">
        <p className="px-3 pt-1 pb-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
          Gestión
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const activo = seccionActiva === item.id;
          const esAgenda = item.id === 'agenda';

          return (
            <div key={item.id} className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  if (esAgenda) {
                    if (seccionActiva === 'agenda') {
                      setAgendaExpandida((v) => !v);
                    } else {
                      onCambiarSeccion('agenda');
                      setAgendaExpandida(true);
                    }
                  } else {
                    onCambiarSeccion(item.id);
                    setMenuMovilAbierto(false);
                  }
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  activo
                    ? 'bg-[#121316] text-white shadow-xs dark:bg-[#00D2D3]/15 dark:text-[#5CE8E9]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#121316] dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    activo ? 'text-[#00D2D3]' : 'text-slate-400 dark:text-zinc-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.label}</p>
                  <p
                    className={`truncate text-[11px] ${
                      activo
                        ? 'text-neutral-300 dark:text-[#5CE8E9]/75'
                        : 'text-slate-400 dark:text-zinc-500'
                    }`}
                  >
                    {item.descripcion}
                  </p>
                </div>
                {esAgenda && (
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      agendaExpandida ? 'rotate-180' : ''
                    } ${activo ? 'text-[#00D2D3]' : 'text-slate-400'}`}
                  />
                )}
              </button>

              {esAgenda && agendaExpandida && (
                <div className="ml-5 space-y-0.5 border-l border-slate-200 pl-3 dark:border-white/[0.08]">
                  {SUBMENU_AGENDA.map((sub) => {
                    const subActivo =
                      seccionActiva === 'agenda' && subfiltroAgenda === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          onSeleccionarSubfiltroAgenda(sub.id);
                          setMenuMovilAbierto(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                          subActivo
                            ? 'bg-[#00D2D3]/15 font-semibold text-[#0891B2] dark:bg-[#00D2D3]/15 dark:text-[#5CE8E9]'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-[#121316] dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${sub.dotClass}`}
                        />
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-4">
          <p className="px-3 pb-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-zinc-500">
            Mi cuenta
          </p>
          <button
            type="button"
            onClick={() => {
              onCambiarMiClave();
              setMenuMovilAbierto(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#121316] dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
          >
            <KeyRound className="h-4 w-4 text-slate-400 dark:text-zinc-500" />
            <span>Cambiar contraseña</span>
          </button>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#FAFAFA] text-[#121316] transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      {/* Sidebar fijo escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-white/[0.07] dark:bg-[#111113]">
        {sidebarContent}
      </aside>

      {/* Sidebar móvil desplegable */}
      {menuMovilAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMenuMovilAbierto(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[82vw] border-r border-slate-200 bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#111113]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Contenido principal con navbar sticky */}
      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-white/[0.07] dark:bg-[#111113]/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              aria-label="Abrir menú lateral"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="truncate text-base font-bold tracking-tight text-[#121316] sm:text-lg dark:text-zinc-50">
                {tituloSeccion}
              </h1>
              <span
                role="status"
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium md:inline-flex ${
                  enVivo
                    ? 'border-[#00D2D3]/35 bg-[#00D2D3]/10 text-[#0891B2] dark:border-[#00D2D3]/25 dark:bg-[#00D2D3]/15 dark:text-[#5CE8E9]'
                    : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    enVivo ? 'bg-[#0891B2] dark:bg-[#00D2D3]' : 'bg-slate-400'
                  }`}
                />
                {enVivo ? 'En vivo' : 'Sin conexión'}
              </span>
            </div>
          </div>

          {/* Centro: cápsula limpia de fecha (calendario animado) + hora en vivo */}
          <RelojYCalendario
            fechaSeleccionadaISO={fechaSeleccionadaISO}
            onSeleccionarFecha={onSeleccionarFecha}
          />

          <div className="flex items-center gap-2">
            {/* Cambio claro/oscuro */}
            <button
              type="button"
              onClick={alternarTema}
              aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={oscuro ? 'Modo claro' : 'Modo oscuro'}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#121316] dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {oscuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Acceso directo con nombre de usuario */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuUsuarioAbierto((v) => !v)}
                aria-expanded={menuUsuarioAbierto}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50 dark:border-white/[0.09] dark:bg-zinc-900 dark:hover:bg-zinc-800"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#121316] text-[11px] font-bold text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]">
                  {iniciales}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[#121316] xl:block dark:text-zinc-100">
                  {usuarioNombre}
                </span>
              </button>

              {menuUsuarioAbierto && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuUsuarioAbierto(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-white/[0.09] dark:bg-[#111113]">
                    <div className="border-b border-slate-100 px-3 py-2 dark:border-white/[0.06]">
                      <p className="truncate text-xs font-semibold text-[#121316] dark:text-zinc-100">
                        {usuarioNombre}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400">
                        {usuarioCorreo}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-[#00D2D3]/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#0891B2] dark:text-[#5CE8E9]">
                        {usuarioRol}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuUsuarioAbierto(false);
                        onCambiarSeccion('equipo');
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                    >
                      <UserCog className="h-3.5 w-3.5" />
                      Equipo y roles
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuUsuarioAbierto(false);
                        onCambiarMiClave();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Cambiar contraseña
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuUsuarioAbierto(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Salir
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
          {avisoInactividad && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
            >
              <span>
                Por seguridad, tu sesión se cerrará automáticamente en 1 minuto
                por inactividad. Mueve el cursor o presiona una tecla para continuar.
              </span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
