"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { BellRing, CalendarDays, MailCheck, UserCheck } from "lucide-react";

const PASOS = [
  {
    numero: "01",
    titulo: "Elige fecha y hora",
    detalle: "Selecciona un bloque disponible en horario de Chile según los días de atención.",
    etiqueta: "Disponibilidad real",
    resumen: "Los horarios ocupados y feriados se descuentan automáticamente antes de confirmar.",
    icono: CalendarDays,
  },
  {
    numero: "02",
    titulo: "Completa tus datos",
    detalle: "Solo tu nombre, teléfono y correo para enviarte el comprobante de tu reserva.",
    etiqueta: "Sin crear cuenta",
    resumen: "No necesitas usuario ni contraseña; puedes elegir si quieres recibir avisos por WhatsApp.",
    icono: UserCheck,
  },
  {
    numero: "03",
    titulo: "Recibe tu confirmación",
    detalle: "Te enviamos el resumen por correo con tu enlace personal para gestionar la hora.",
    etiqueta: "Correo inmediato",
    resumen: "Guarda el enlace privado para revisar, reagendar o cancelar tu cita cuando lo necesites.",
    icono: MailCheck,
  },
  {
    numero: "04",
    titulo: "Recordatorios antes de ir",
    detalle: "Avisos automáticos 24 horas y 2 horas antes si activaste las notificaciones.",
    etiqueta: "WhatsApp 24 h y 2 h",
    resumen: "Te recordamos tu atención con anticipación para que no pierdas tu turno.",
    icono: BellRing,
  },
];

export default function Steps() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activo, setActivo] = useState(0);
  const pasoActual = PASOS[activo];
  const IconoActual = pasoActual.icono;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 50%"],
  });
  const lineScale = useSpring(useTransform(scrollYProgress, [0, 1], [0.1, 1]), {
    stiffness: 150,
    damping: 26,
  });

  return (
    <section id="recorrido" ref={sectionRef} className="bg-[#FAFAFA] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-10 max-w-2xl"
        >
          <span className="font-mono text-xs font-bold tracking-widest text-[#0891B2]">
            CÓMO FUNCIONA
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#121316] sm:text-5xl">
            Reservar toma cuatro pasos.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Todo el proceso está pensado para que agendes en menos de un minuto desde el
            teléfono o computador.
          </p>
        </motion.div>

        {/* Línea de progreso animada con el scroll */}
        <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-slate-200">
          <motion.div
            style={{ scaleX: lineScale }}
            className="h-full w-full origin-left bg-[#00D2D3]"
          />
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p, i) => {
            const esActivo = i === activo;
            const Icono = p.icono;
            return (
              <motion.li
                key={p.numero}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                className={`relative overflow-hidden rounded-2xl border transition-colors ${
                  esActivo
                    ? "border-[#121316] bg-[#121316] text-white shadow-lg shadow-slate-900/10"
                    : "border-slate-200 bg-white text-[#121316] hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={esActivo}
                  onClick={() => setActivo(i)}
                  className="flex h-full w-full flex-col items-start gap-3 p-6 text-left"
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                        esActivo
                          ? "bg-[#00D2D3] text-[#121316]"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      PASO {p.numero}
                    </span>
                    <Icono
                      className={`h-4 w-4 ${
                        esActivo ? "text-[#00D2D3]" : "text-slate-400"
                      }`}
                    />
                  </div>
                  <h3 className="text-lg font-extrabold tracking-tight">{p.titulo}</h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      esActivo ? "text-neutral-300" : "text-slate-600"
                    }`}
                  >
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
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-xs"
            aria-live="polite"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#121316] px-3.5 py-1.5 text-xs font-bold text-[#00D2D3]">
              <IconoActual className="h-3.5 w-3.5" />
              {pasoActual.etiqueta}
            </span>
            <p className="text-sm font-medium text-slate-700">{pasoActual.resumen}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
