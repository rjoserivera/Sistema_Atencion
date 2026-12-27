"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { RUTA_AGENDAR } from "@/lib/datos";
import type {
  BloqueResumenPublico,
  EstadoBloquePublico,
  ResumenPublicoResponse,
} from "@/lib/resumen-publico";

type FiltroPublico = "todos" | "disponibles" | "reservados";

const ESTADO_BLOQUE_UI: Record<
  EstadoBloquePublico,
  { descripcion: string; badge: string; rowClass: string; badgeClass: string }
> = {
  disponible: {
    descripcion: "Disponible para agendar",
    badge: "Libre",
    rowClass: "border-[#00D2D3]/35 bg-[#00D2D3]/10 text-white",
    badgeClass: "bg-[#00D2D3] text-[#121316]",
  },
  ocupado: {
    descripcion: "Bloque reservado",
    badge: "Ocupado",
    rowClass: "border-white/10 bg-white/5 text-white",
    badgeClass: "bg-white/10 text-neutral-200",
  },
  atendido: {
    descripcion: "Horario atendido",
    badge: "Atendido",
    rowClass: "border-white/10 bg-white/5 text-white",
    badgeClass: "bg-cyan-500/20 text-cyan-300",
  },
  pasado: {
    descripcion: "Horario finalizado",
    badge: "Pasado",
    rowClass: "border-white/5 bg-white/[0.03] text-neutral-400",
    badgeClass: "bg-white/5 text-neutral-500",
  },
};

function coincideFiltro(
  bloque: BloqueResumenPublico,
  filtro: FiltroPublico
): boolean {
  if (filtro === "todos") return true;
  if (filtro === "disponibles") return bloque.estado === "disponible";
  return bloque.estado === "ocupado" || bloque.estado === "atendido";
}

async function obtenerResumenPublico(
  signal?: AbortSignal
): Promise<ResumenPublicoResponse> {
  const res = await fetch("/api/resumen-publico", {
    cache: "no-store",
    signal,
  });

  if (!res.ok) {
    throw new Error("No se pudo obtener la disponibilidad actual.");
  }

  return (await res.json()) as ResumenPublicoResponse;
}

export default function LivePanel() {
  const [datos, setDatos] = useState<ResumenPublicoResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroPublico>("todos");

  useEffect(() => {
    const controller = new AbortController();

    obtenerResumenPublico(controller.signal)
      .then((json) => {
        setDatos(json);
        setError(null);
        setCargando(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("No se pudo conectar con la base de datos en este momento.");
        setCargando(false);
      });

    return () => controller.abort();
  }, []);

  const recargarResumen = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      const json = await obtenerResumenPublico();
      setDatos(json);
    } catch {
      setError("No se pudo conectar con la base de datos en este momento.");
    } finally {
      setCargando(false);
    }
  }, []);

  const bloquesVisibles = useMemo(() => {
    if (!datos) return [];
    return datos.bloques.filter((b) => coincideFiltro(b, filtro));
  }, [datos, filtro]);

  const reservadosTotal = datos
    ? datos.resumen.ocupados + datos.resumen.atendidas
    : 0;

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
            DISPONIBILIDAD EN VIVO
          </span>
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Horarios reales conectados a Supabase.
          </h2>
          <p className="text-base text-neutral-300">
            Consulta los bloques configurados de atención y el conteo actualizado de horas
            disponibles y reservadas, resguardando siempre la privacidad de cada cliente.
          </p>

          <ul className="space-y-2.5 text-sm text-neutral-300">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Horarios y feriados leídos directamente desde PostgreSQL
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Conteos agregados sin exponer nombres, teléfonos ni correos (RNF03)
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
              Salto automático al próximo día hábil si hoy está cerrado o bloqueado
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={cargando}
              onClick={() => void recargarResumen()}
              className="inline-flex items-center gap-2 rounded-full bg-[#00D2D3] px-6 py-3 text-sm font-black text-[#121316] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${cargando ? "animate-spin" : ""}`} />
              {cargando ? "Actualizando..." : "Actualizar disponibilidad"}
            </motion.button>

            <Link
              href={RUTA_AGENDAR}
              className="inline-flex items-center rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white transition-colors hover:border-[#00D2D3] hover:text-[#00D2D3]"
            >
              Ir a reservar
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="rounded-3xl border border-white/15 bg-[#1A1C20] p-6 shadow-2xl lg:col-span-7"
          aria-label="Disponibilidad horaria en vivo"
        >
          <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <strong className="block text-base font-bold text-white">
                {datos
                  ? `Agenda · ${datos.fechaEtiqueta}`
                  : "Consultando agenda en Supabase..."}
              </strong>
              <span className="text-xs text-neutral-400">
                {datos?.horario
                  ? `Atención ${datos.horario.horaApertura} a ${datos.horario.horaCierre} · Bloques de ${datos.horario.duracionMinutos} min`
                  : "Zona horaria America/Santiago"}
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                error
                  ? "bg-red-500/15 text-red-300"
                  : "bg-[#00D2D3]/15 text-[#00D2D3]"
              }`}
            >
              <motion.span
                className={`h-2 w-2 rounded-full ${
                  error ? "bg-red-400" : "bg-[#00D2D3]"
                }`}
                animate={error ? undefined : { scale: [1, 1.35, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
              {error ? "SIN CONEXIÓN" : cargando ? "CARGANDO" : "EN VIVO"}
            </span>
          </header>

          {datos && !datos.estadoHoy.abierto && datos.estadoHoy.motivoCierre && (
            <div className="mb-4 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              Hoy cerrado ({datos.estadoHoy.motivoCierre}).
              {!datos.esHoy && (
                <> Mostrando disponibilidad del próximo día hábil ({datos.fechaEtiqueta}).</>
              )}
            </div>
          )}

          {error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center">
              <p className="text-sm font-medium text-red-200">{error}</p>
              <button
                type="button"
                onClick={() => void recargarResumen()}
                className="mt-3 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/20"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <span className="block text-xs text-neutral-400">Bloques día</span>
                  <strong className="mt-1 block font-mono text-2xl font-black text-white tabular-nums">
                    {datos ? datos.resumen.totalBloques : "—"}
                  </strong>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <span className="block text-xs text-neutral-400">Disponibles</span>
                  <strong className="mt-1 block font-mono text-2xl font-black text-[#00D2D3] tabular-nums">
                    {datos ? datos.resumen.disponibles : "—"}
                  </strong>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <span className="block text-xs text-neutral-400">Reservados</span>
                  <strong className="mt-1 block font-mono text-2xl font-black text-white tabular-nums">
                    {datos ? reservadosTotal : "—"}
                  </strong>
                </div>
              </div>

              {datos?.proximaHoraDisponible && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00D2D3]/30 bg-[#00D2D3]/10 px-4 py-2.5 text-xs">
                  <span className="text-neutral-200">
                    Próxima hora disponible:{" "}
                    <strong className="font-mono text-[#00D2D3]">
                      {datos.proximaHoraDisponible} h ({datos.fechaEtiqueta})
                    </strong>
                  </span>
                  <Link
                    href={RUTA_AGENDAR}
                    className="font-bold text-[#00D2D3] underline hover:no-underline"
                  >
                    Reservar ahora
                  </Link>
                </div>
              )}

              <div
                className="mb-4 flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filtrar bloques horarios"
              >
                {(
                  [
                    ["todos", "Todos"],
                    ["disponibles", "Disponibles"],
                    ["reservados", "Reservados"],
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

              <div className="max-h-[290px] space-y-2 overflow-y-auto pr-1">
                {cargando && !datos ? (
                  <p className="py-8 text-center text-sm text-neutral-400">
                    Cargando bloques horarios desde Supabase...
                  </p>
                ) : bloquesVisibles.length === 0 ? (
                  <p className="py-8 text-center text-sm text-neutral-400">
                    No hay bloques para mostrar con el filtro seleccionado.
                  </p>
                ) : (
                  <AnimatePresence initial={false}>
                    {bloquesVisibles.map((bloque) => {
                      const ui = ESTADO_BLOQUE_UI[bloque.estado];
                      return (
                        <motion.div
                          key={bloque.hora}
                          layout
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-xl border px-4 py-2.5 ${ui.rowClass}`}
                        >
                          <span className="font-mono text-sm font-bold tabular-nums">
                            {bloque.hora}
                          </span>
                          <span className="text-sm font-medium">{ui.descripcion}</span>
                          <span
                            className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${ui.badgeClass}`}
                          >
                            {ui.badge}
                          </span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
