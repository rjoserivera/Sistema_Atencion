"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const PASOS = [
  {
    numero: "01",
    titulo: "Elige fecha y hora",
    detalle: "Bloques libres de 30 min en hora de Chile, descontando feriados y bloqueos.",
    endpoint: "GET /api/disponibilidad",
    resumen: "Calcula horarios libres en tiempo real cruzando horarios, bloqueos y citas activas.",
  },
  {
    numero: "02",
    titulo: "Deja tus datos",
    detalle: "Nombre, teléfono internacional y correo con consentimiento explícito (Ley 21.719).",
    endpoint: "POST /api/citas",
    resumen: "Valida el formato, guarda la reserva y genera su token_gestion único.",
  },
  {
    numero: "03",
    titulo: "Recibe confirmación",
    detalle: "Correo inmediato con el resumen y tu enlace privado para cambiar o anular la hora.",
    endpoint: "Resend / Brevo",
    resumen: "Registra el resultado del envío en la tabla notificaciones para control del panel.",
  },
  {
    numero: "04",
    titulo: "Recordatorios WhatsApp",
    detalle: "Avisos automáticos 24 horas y 2 horas antes si aceptaste recibir notificaciones.",
    endpoint: "GET /api/recordatorios",
    resumen: "Tarea programada protegida con CRON_SECRET e índice único anti duplicados.",
  },
];

export default function Steps() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activo, setActivo] = useState(0);
  const pasoActual = PASOS[activo];

  // Barra de progreso conectada al scroll real de esta sección
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 50%"],
  });
  const lineScale = useSpring(useTransform(scrollYProgress, [0, 1], [0.1, 1]), {
    stiffness: 150,
    damping: 26,
  });

  return (
    <section id="recorrido" ref={sectionRef} className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <span className="font-mono text-xs font-bold tracking-widest text-[#0891B2]">
            FLUJO COMPLETO
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#121316] sm:text-5xl">
            Reservar toma cuatro pasos.
          </h2>
        </motion.div>

        {/* Línea de progreso animada con el scroll */}
        <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-neutral-200">
          <motion.div
            style={{ scaleX: lineScale }}
            className="h-full w-full origin-left bg-[#00D2D3]"
          />
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p, i) => {
            const esActivo = i === activo;
            return (
              <motion.li
                key={p.numero}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
                  esActivo
                    ? "border-[#121316] bg-[#121316] text-white"
                    : "border-black/10 bg-neutral-50 text-[#121316]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={esActivo}
                  onClick={() => setActivo(i)}
                  className="flex h-full w-full flex-col items-start gap-3 p-6 text-left"
                >
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                      esActivo ? "bg-[#00D2D3] text-[#121316]" : "bg-[#121316] text-white"
                    }`}
                  >
                    PASO {p.numero}
                  </span>
                  <h3 className="text-lg font-extrabold tracking-tight">{p.titulo}</h3>
                  <p className={`text-sm ${esActivo ? "text-neutral-300" : "text-neutral-600"}`}>
                    {p.detalle}
                  </p>
                </button>
              </motion.li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={activo}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-neutral-50 px-6 py-4"
            aria-live="polite"
          >
            <code className="rounded-lg bg-[#121316] px-3 py-1.5 font-mono text-xs font-bold text-[#00D2D3]">
              {pasoActual.endpoint}
            </code>
            <p className="text-sm font-medium text-neutral-700">{pasoActual.resumen}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
