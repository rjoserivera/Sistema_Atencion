"use client";

import type React from "react";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Link2,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { RUTA_AGENDAR } from "@/lib/datos";

type BenefitItem = {
  id: string;
  icon: typeof ShieldCheck;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
};

const BENEFITS: BenefitItem[] = [
  {
    id: "disponibilidad",
    icon: ShieldCheck,
    title: "Puntual",
    subtitle: "Sin horas duplicadas",
    description: "Cada bloque médico queda reservado exclusivamente para un paciente.",
    accent: "#00D2D3",
  },
  {
    id: "recordatorios",
    icon: BellRing,
    title: "24h / 2h",
    subtitle: "Recordatorios automáticos",
    description: "Confirmación por correo y avisos por WhatsApp antes de tu consulta.",
    accent: "#38BDF8",
  },
  {
    id: "enlace",
    icon: Link2,
    title: "1 enlace",
    subtitle: "Sin crear cuenta",
    description: "Reagenda o cancela tu hora desde tu correo o WhatsApp en segundos.",
    accent: "#2DD4BF",
  },
  {
    id: "envivo",
    icon: Radio,
    title: "En vivo",
    subtitle: "Disponibilidad real",
    description: "Los bloques liberados vuelven a mostrarse disponibles al momento.",
    accent: "#00D2D3",
  },
];

function BenefitCard({ item, index }: { item: BenefitItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 28 });
  const springY = useSpring(y, { stiffness: 260, damping: 28 });
  const rotateX = useTransform(springY, [-0.5, 0.5], ["6deg", "-6deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-6deg", "6deg"]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  const Icon = item.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="group relative"
    >
      <div className="relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#181A1F] p-6 transition-colors hover:border-[#00D2D3]/40">
        <div className="relative z-10 flex h-full flex-col justify-between gap-5">
          <span
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10"
            style={{ backgroundColor: `${item.accent}18`, color: item.accent }}
          >
            <Icon className="h-5 w-5" />
          </span>

          <div>
            <p
              className="text-3xl font-black tracking-tight sm:text-4xl"
              style={{ color: item.accent }}
            >
              {item.title}
            </p>
            <h3 className="mt-1 text-base font-bold text-white">{item.subtitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              {item.description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Problems() {
  const sectionRef = useRef<HTMLElement>(null);
  const [estadoDemo, setEstadoDemo] = useState<"confirmada" | "cancelada">("confirmada");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const leftX = useSpring(useTransform(scrollYProgress, [0, 0.5], [-20, 0]), {
    stiffness: 120,
    damping: 24,
  });
  const rightX = useSpring(useTransform(scrollYProgress, [0, 0.5], [20, 0]), {
    stiffness: 120,
    damping: 24,
  });

  const cancelada = estadoDemo === "cancelada";

  return (
    <section
      id="sistema"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#121316] py-20 text-white md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D2D3]/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl"
        >
          <span className="font-mono text-xs font-bold tracking-widest text-[#00D2D3]">
            ATENCIÓN A PACIENTES
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Un centro médico pensado para tu tranquilidad.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-400">
            Agenda tu consulta desde el celular sin llamadas ni filas de espera. Recibes tu
            comprobante al instante y te recordamos tu hora antes de asistir.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, i) => (
            <BenefitCard key={item.id} item={item} index={i} />
          ))}
        </div>

        {/* Vista limpia de beneficios reales para el cliente */}
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <motion.div
            style={{ x: leftX }}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181A1F] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D2D3]">
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmación inmediata
                </span>
                <span className="rounded-full bg-[#00D2D3]/15 px-3 py-1 text-[11px] font-bold text-[#00D2D3]">
                  Horario protegido
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-white">
                Tu hora queda asegurada al momento de confirmar
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Apenas completas tu reserva, el bloque se marca como ocupado para que nadie
                más pueda tomarlo y recibes tu comprobante al instante.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-neutral-300">
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
                  Resumen con fecha y hora en horario de Chile
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
                  Opción para agregar la cita a Google Calendar o Apple Calendar
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
                  Aviso automático por correo y recordatorios por WhatsApp
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.07]">
              <Link
                href={RUTA_AGENDAR}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#00D2D3] transition-colors hover:text-white"
              >
                Ver horarios disponibles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            style={{ x: rightX }}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181A1F] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300">
                  <CalendarCheck2 className="h-4 w-4 text-[#00D2D3]" />
                  Gestión desde tu enlace personal
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    cancelada
                      ? "bg-red-500/20 text-red-300"
                      : "bg-[#00D2D3]/15 text-[#00D2D3]"
                  }`}
                >
                  {cancelada ? "Hora liberada" : "Confirmada"}
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-[#00D2D3]" />
                  <span>Ejemplo de vista del cliente</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  {cancelada
                    ? "Si cancelas con anticipación, el horario vuelve a quedar libre automáticamente para que otra persona pueda reservarlo."
                    : "Desde el enlace que recibes por correo o WhatsApp puedes revisar el estado de tu cita, cambiarla o cancelarla sin registrarte."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setEstadoDemo("confirmada")}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  !cancelada
                    ? "bg-[#00D2D3] text-[#121316]"
                    : "border border-white/15 text-neutral-200 hover:bg-white/10"
                }`}
              >
                Ver confirmada
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setEstadoDemo("cancelada")}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  cancelada
                    ? "bg-red-500/25 text-red-200"
                    : "border border-white/15 text-neutral-200 hover:bg-red-500/20 hover:text-red-200"
                }`}
              >
                Ver cancelación
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
