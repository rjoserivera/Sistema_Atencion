"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type EstadoFiltro = "todas" | "confirmada" | "atendida";

type CitaDemo = {
  hora: string;
  nombre: string;
  estado: "Confirmada" | "Atendida";
  aviso: string;
  nueva?: boolean;
};

const BASE: CitaDemo[] = [
  {
    hora: "09:30",
    nombre: "Ana Paredes",
    estado: "Atendida",
    aviso: "Correo ✓ · WhatsApp 24 h y 2 h ✓",
  },
  {
    hora: "10:30",
    nombre: "Luis Soto",
    estado: "Confirmada",
    aviso: "Correo ✓ · WhatsApp 24 h ✓",
  },
  {
    hora: "12:00",
    nombre: "Marta Valdés",
    estado: "Confirmada",
    aviso: "Correo ✓ · Recordatorio 2 h pendiente",
  },
];

const CITA_ENTRANTE: CitaDemo = {
  hora: "11:00",
  nombre: "Carlos Muñoz · Nueva reserva",
  estado: "Confirmada",
  aviso: "Correo de confirmación enviado ✓",
  nueva: true,
};

export default function LivePanel() {
  const ref = useRef<HTMLDivElement>(null);
  const [citas, setCitas] = useState<CitaDemo[]>(BASE);
  const [filtro, setFiltro] = useState<EstadoFiltro>("todas");
  const [simulada, setSimulada] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        timer = setTimeout(() => {
          setCitas([BASE[0], BASE[1], CITA_ENTRANTE, BASE[2]]);
          setSimulada(true);
        }, 600);
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      clearTimeout(timer);
    };
  }, []);

  function alternarSimulacion() {
    if (simulada) {
      setCitas(BASE);
      setSimulada(false);
    } else {
      setCitas([BASE[0], BASE[1], CITA_ENTRANTE, BASE[2]]);
      setSimulada(true);
    }
  }

  const citasVisibles = citas.filter((c) => {
    if (filtro === "todas") return true;
    return c.estado.toLowerCase() === filtro;
  });

  const confirmadasCount = citas.filter((c) => c.estado === "Confirmada").length;
  const avisosEnviadosCount = citas.filter((c) => !c.aviso.includes("pendiente")).length;

  return (
    <section id="panel" className="bg-[#121316] py-20 text-white md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="space-y-6 lg:col-span-5"
        >
          <span className="font-mono text-xs font-bold tracking-widest text-[#00D2D3]">
            PANEL ADMINISTRATIVO
          </span>
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            El negocio ve la agenda en vivo.
          </h2>
          <p className="text-base text-neutral-300">
            El administrador inicia sesión con Supabase Auth y ve las citas del día ordenadas por
            bloque. Cada reserva nueva aparece al instante vía Supabase Realtime.
          </p>

          <ul className="space-y-2.5 text-sm text-neutral-300">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Filtros por fecha, estado y búsqueda por cliente
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Cancelar o reagendar liberando el bloque al instante
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Registro visible de envíos: enviado, pendiente o fallido
            </li>
          </ul>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={alternarSimulacion}
            className="rounded-full bg-[#00D2D3] px-6 py-3 text-sm font-black text-[#121316] hover:bg-white"
          >
            {simulada ? "Reiniciar vista de ejemplo" : "Simular nueva reserva"}
          </motion.button>
        </motion.div>

        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="rounded-3xl border border-white/15 bg-[#1A1C20] p-6 shadow-2xl lg:col-span-7"
          aria-label="Vista previa del panel administrativo"
        >
          <header className="mb-5 flex items-start justify-between gap-3">
            <div>
              <strong className="block text-base font-bold text-white">
                Agenda de hoy · Lunes 14 dic
              </strong>
              <span className="text-xs text-neutral-400">Sincronizado con Supabase Realtime</span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#00D2D3]/15 px-3 py-1 font-mono text-xs font-bold text-[#00D2D3]">
              <motion.span
                className="h-2 w-2 rounded-full bg-[#00D2D3]"
                animate={{ scale: [1, 1.35, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
              EN VIVO
            </span>
          </header>

          <div className="mb-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <span className="block text-xs text-neutral-400">Citas hoy</span>
              <strong className="mt-1 block font-mono text-2xl font-black text-white tabular-nums">
                {citas.length}
              </strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <span className="block text-xs text-neutral-400">Confirmadas</span>
              <strong className="mt-1 block font-mono text-2xl font-black text-[#00D2D3] tabular-nums">
                {confirmadasCount}
              </strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <span className="block text-xs text-neutral-400">Avisos OK</span>
              <strong className="mt-1 block font-mono text-2xl font-black text-white tabular-nums">
                {avisosEnviadosCount}
              </strong>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar citas">
            {(
              [
                ["todas", "Todas"],
                ["confirmada", "Confirmadas"],
                ["atendida", "Atendidas"],
              ] as const
            ).map(([valor, etiqueta]) => {
              const sel = filtro === valor;
              return (
                <button
                  key={valor}
                  type="button"
                  role="tab"
                  aria-selected={sel}
                  onClick={() => setFiltro(valor)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    sel ? "text-[#121316]" : "border border-white/15 text-neutral-300"
                  }`}
                >
                  {sel && (
                    <motion.span
                      layoutId="panel-filter-pill"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#00D2D3]"
                    />
                  )}
                  <span className="relative z-10">{etiqueta}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {citasVisibles.map((c) => (
                <motion.div
                  key={c.hora}
                  layout
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className={`grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-xl border px-4 py-3 ${
                    c.nueva
                      ? "border-[#00D2D3] bg-[#00D2D3] text-[#121316]"
                      : "border-white/10 bg-white/5 text-white"
                  }`}
                >
                  <span className="font-mono text-sm font-bold tabular-nums">{c.hora}</span>
                  <div>
                    <strong className="block text-sm font-bold">{c.nombre}</strong>
                    <small
                      className={`block text-xs ${
                        c.nueva ? "text-[#121316]/80" : "text-neutral-400"
                      }`}
                    >
                      {c.aviso}
                    </small>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                      c.nueva
                        ? "bg-[#121316] text-[#00D2D3]"
                        : c.estado === "Atendida"
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-white/10 text-neutral-200"
                    }`}
                  >
                    {c.estado}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
