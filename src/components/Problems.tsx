"use client";

import type React from "react";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { BellRing, Link2, Radio, ShieldAlert } from "lucide-react";

type BentoItem = {
  id: string;
  icon: typeof ShieldAlert;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
};

const FEATURES: BentoItem[] = [
  {
    id: "concurrencia",
    icon: ShieldAlert,
    title: "Cero",
    subtitle: "Dobles reservas",
    description: "Índice único citas_inicio_activa en PostgreSQL.",
    accent: "#00D2D3",
  },
  {
    id: "whatsapp",
    icon: BellRing,
    title: "24h / 2h",
    subtitle: "WhatsApp automático",
    description: "Confirmación por correo y avisos sin duplicados.",
    accent: "#38BDF8",
  },
  {
    id: "enlace",
    icon: Link2,
    title: "1 clic",
    subtitle: "Reagenda o cancela",
    description: "Enlace personal con token sin crear cuenta.",
    accent: "#2DD4BF",
  },
  {
    id: "realtime",
    icon: Radio,
    title: "En vivo",
    subtitle: "Agenda actualizada",
    description: "El panel se actualiza al instante sin recargar.",
    accent: "#00D2D3",
  },
];

function TiltCard({ item, index }: { item: BentoItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-8deg", "8deg"]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
    setHovered(false);
  }

  const Icon = item.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="group relative"
    >
      <div
        className="absolute -inset-[1px] rounded-2xl opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(135deg, ${item.accent}55, transparent, ${item.accent}55)`,
        }}
      />

      <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#1A1C20] p-6">
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={
            hovered
              ? {
                  opacity: 1,
                  background:
                    "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.08) 50%, transparent 80%)",
                }
              : { opacity: 0 }
          }
          transition={{ duration: 0.3 }}
        />

        <div className="relative z-10 flex h-full flex-col justify-between gap-4">
          <span
            className="grid h-10 w-10 place-items-center rounded-xl"
            style={{ backgroundColor: `${item.accent}20`, color: item.accent }}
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
            <p className="mt-2 text-sm text-neutral-400">{item.description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Problems() {
  const sectionRef = useRef<HTMLElement>(null);
  const [choqueProbado, setChoqueProbado] = useState(false);
  const [citaCancelada, setCitaCancelada] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const leftX = useSpring(useTransform(scrollYProgress, [0, 0.5], [-30, 0]), {
    stiffness: 120,
    damping: 24,
  });
  const rightX = useSpring(useTransform(scrollYProgress, [0, 0.5], [30, 0]), {
    stiffness: 120,
    damping: 24,
  });

  return (
    <section
      id="sistema"
      ref={sectionRef}
      className="overflow-hidden bg-[#121316] py-20 text-white md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 max-w-2xl"
        >
          <span className="font-mono text-xs font-bold tracking-widest text-[#00D2D3]">
            QUÉ RESUELVE
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Lo que deja de pasar en tu agenda.
          </h2>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item, i) => (
            <TiltCard key={item.id} item={item} index={i} />
          ))}
        </div>

        {/* Tarjetas con movimiento ligado al scroll */}
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <motion.div
            style={{ x: leftX }}
            className="rounded-2xl border border-white/10 bg-[#1A1C20] p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-[#00D2D3]">
                PostgreSQL · citas_inicio_activa
              </code>
              <span className="rounded-full bg-[#00D2D3]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#00D2D3]">
                CONCURRENCIA
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
                <div>
                  <strong className="block text-white">Persona A · 10:00:00.120</strong>
                  <small className="text-neutral-400">Reserva guardada primero</small>
                </div>
                <span className="rounded-full bg-[#00D2D3]/20 px-3 py-1 font-mono text-xs font-bold text-[#00D2D3]">
                  201 OK
                </span>
              </div>

              <motion.div
                animate={choqueProbado ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm"
              >
                <div>
                  <strong className="block text-white">Persona B · 10:00:00.124</strong>
                  <small className="text-neutral-400">Mismo bloque horario</small>
                </div>
                <span className="rounded-full bg-red-500/20 px-3 py-1 font-mono text-xs font-bold text-red-300">
                  409 OCUPADO
                </span>
              </motion.div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setChoqueProbado((v) => !v)}
                className="rounded-full bg-[#00D2D3] px-4 py-2 text-xs font-black text-[#121316] hover:bg-white"
              >
                {choqueProbado ? "Reiniciar prueba" : "Simular choque simultáneo"}
              </motion.button>
              <span className="text-xs text-neutral-400">
                {choqueProbado
                  ? "Persona B ve al instante los horarios libres."
                  : "Índice único sobre estado <> 'cancelada'"}
              </span>
            </div>
          </motion.div>

          <motion.div
            style={{ x: rightX }}
            className="rounded-2xl border border-white/10 bg-[#1A1C20] p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <code className="font-mono text-xs text-neutral-300">/cita/9f3a-b2c1</code>
              <span
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                  citaCancelada
                    ? "bg-red-500/20 text-red-300"
                    : "bg-[#00D2D3]/20 text-[#00D2D3]"
                }`}
              >
                {citaCancelada ? "CANCELADA" : "CONFIRMADA"}
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-white/5 p-4">
              <strong className="block text-base text-white">
                Lunes 14 de diciembre · 10:00 h
              </strong>
              <p className="mt-1 text-sm text-neutral-400">
                {citaCancelada
                  ? "El bloque de las 10:00 volvió a quedar disponible en el calendario."
                  : "Camila Pérez · +56 9 8421 0000 · Bloque de 30 min"}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setCitaCancelada(false)}
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
              >
                Reagendar hora
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setCitaCancelada(true)}
                className="rounded-full bg-red-500/20 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/30"
              >
                {citaCancelada ? "Bloque liberado ✓" : "Cancelar y liberar"}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
