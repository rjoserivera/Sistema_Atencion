"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RUTA_AGENDAR } from "@/lib/datos";

const springConfig = { stiffness: 110, damping: 24, restDelta: 0.001 };

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const imgY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 110]), springConfig);
  const imgScale = useSpring(useTransform(scrollYProgress, [0, 0.8], [1, 0.92]), springConfig);
  const imgRotate = useSpring(useTransform(scrollYProgress, [0, 1], [0, 4]), springConfig);
  const copyY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 45]), springConfig);
  const copyOpacity = useSpring(useTransform(scrollYProgress, [0, 0.75], [1, 0.2]), springConfig);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-white pt-12 pb-20 md:pt-16 md:pb-28"
    >
      {/* Orbes calipso suaves */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-6 h-56 w-56 rounded-full bg-[#00D2D3]/15 blur-3xl"
        animate={{ x: [0, 28, 0], y: [0, -18, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 bottom-12 h-72 w-72 rounded-full bg-[#00D2D3]/20 blur-3xl"
        animate={{ x: [0, -32, 0], y: [0, 22, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
        {/* Texto directo y claro */}
        <motion.div style={{ y: copyY, opacity: copyOpacity }} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#121316] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-white"
          >
            <span className="h-2 w-2 rounded-full bg-[#00D2D3]" />
            RESERVAS EN LÍNEA · CHILE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-4xl font-black tracking-tight text-[#121316] sm:text-6xl lg:text-[62px] lg:leading-[1.04]"
          >
            Agenda tu hora{" "}
            <span className="inline-block rounded-xl bg-[#00D2D3] px-2.5 py-0.5 text-[#121316]">
              en segundos.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg"
          >
            Elige día y horario disponible desde el celular, recibe tu confirmación por correo y
            recordatorios por WhatsApp antes de tu atención.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="flex flex-wrap items-center gap-3"
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link
                href={RUTA_AGENDAR}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#121316] px-6 py-3 text-sm font-bold text-[#00D2D3] shadow-lg transition-colors hover:bg-[#00D2D3] hover:text-[#121316]"
              >
                Reservar mi hora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <a
                href="#sistema"
                className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#121316]/15 bg-white px-6 py-3 text-sm font-bold text-[#121316] transition-colors hover:border-[#121316]"
              >
                Ver qué incluye
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32 }}
            className="grid grid-cols-3 gap-4 border-t border-black/10 pt-6"
          >
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500">DURACIÓN</p>
              <p className="mt-1 text-sm font-bold text-[#121316]">30 min por cita</p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500">AVISOS</p>
              <p className="mt-1 text-sm font-bold text-[#121316]">WhatsApp 24 h y 2 h</p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500">AGENDA</p>
              <p className="mt-1 text-sm font-bold text-[#121316]">Panel en vivo</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Imagen referencial con parallax al hacer scroll */}
        <motion.div
          style={{ y: imgY, scale: imgScale, rotate: imgRotate }}
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 110, damping: 20, delay: 0.18 }}
          className="relative"
        >
          <div className="relative">
            <Image
              src="/images/hero-agenda.jpg"
              alt="Vista referencial del sistema de agendamiento de citas en teléfono móvil"
              width={1200}
              height={900}
              priority
              className="h-auto w-full rounded-3xl object-contain"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
