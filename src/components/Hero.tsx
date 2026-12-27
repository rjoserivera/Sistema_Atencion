"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, CalendarCheck2, ShieldCheck, Stethoscope } from "lucide-react";
import { RUTA_AGENDAR } from "@/lib/datos";
import { BrandLogo } from "@/components/ui/BrandLogo";

const springConfig = { stiffness: 110, damping: 24, restDelta: 0.001 };

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const visualY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 80]), springConfig);
  const visualScale = useSpring(useTransform(scrollYProgress, [0, 0.8], [1, 0.94]), springConfig);
  const copyY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 40]), springConfig);
  const copyOpacity = useSpring(useTransform(scrollYProgress, [0, 0.75], [1, 0.2]), springConfig);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-[#FAFAFA] pt-12 pb-20 transition-colors md:pt-16 md:pb-28 dark:bg-[#09090B]"
    >
      {/* Fondo arquitectónico sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,19,22,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,19,22,0.035)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_35%,transparent_100%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)]"
      />
      {/* Halo calipso sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-[#00D2D3]/10 blur-3xl dark:bg-[#00D2D3]/12"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
        {/* Texto principal orientado a pacientes de clínica */}
        <motion.div style={{ y: copyY, opacity: copyOpacity }} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full bg-[#121316] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-white dark:bg-white/10 dark:text-zinc-100"
          >
            <span className="h-2 w-2 rounded-full bg-[#00D2D3]" />
            CENTRO SER · ATENCIÓN MÉDICA
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-4xl font-black tracking-tight text-[#121316] sm:text-6xl lg:text-[60px] lg:leading-[1.05] dark:text-zinc-50"
          >
            Agenda tu consulta{" "}
            <span className="inline-block rounded-xl bg-[#00D2D3] px-2.5 py-0.5 text-[#121316]">
              sin esperas.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-zinc-400"
          >
            En <strong>Centro Ser</strong> cuidamos tu tiempo y tu bienestar. Reserva tu hora
            médica en línea en pocos pasos, recibe confirmación por correo y recordatorios por
            WhatsApp antes de tu atención.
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
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#121316] px-6 py-3 text-sm font-bold text-[#00D2D3] shadow-lg transition-colors hover:bg-[#00D2D3] hover:text-[#121316] dark:bg-[#00D2D3] dark:text-[#121316] dark:hover:bg-white"
              >
                Reservar mi hora
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <a
                href="#sistema"
                className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#121316]/15 bg-white px-6 py-3 text-sm font-bold text-[#121316] transition-colors hover:border-[#121316] dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-[#00D2D3]"
              >
                Información del centro
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32 }}
            className="grid grid-cols-3 gap-4 border-t border-black/10 pt-6 dark:border-white/10"
          >
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500 dark:text-zinc-500">
                CONSULTA
              </p>
              <p className="mt-1 text-sm font-bold text-[#121316] dark:text-zinc-100">
                30 min por paciente
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500 dark:text-zinc-500">
                AVISOS
              </p>
              <p className="mt-1 text-sm font-bold text-[#121316] dark:text-zinc-100">
                WhatsApp 24 h y 2 h
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-neutral-500 dark:text-zinc-500">
                ATENCIÓN
              </p>
              <p className="mt-1 text-sm font-bold text-[#121316] dark:text-zinc-100">
                Sin crear cuenta
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Presentación limpia del isotipo oficial de Centro Ser */}
        <motion.div
          style={{ y: visualY, scale: visualScale }}
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 110, damping: 20, delay: 0.16 }}
          className="flex items-center justify-center"
        >
          <div className="relative flex w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-10 shadow-xl shadow-slate-900/5 transition-colors sm:p-14 dark:border-white/[0.08] dark:bg-[#111113] dark:shadow-black/50">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(0,210,211,0.16),transparent_62%)] dark:bg-[radial-gradient(circle_at_50%_40%,rgba(0,210,211,0.14),transparent_62%)]"
            />

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 flex h-44 w-44 items-center justify-center rounded-full border border-[#00D2D3]/25 bg-white/80 shadow-inner sm:h-52 sm:w-52 dark:border-[#00D2D3]/20 dark:bg-[#09090B]/70"
            >
              <BrandLogo variant="icon" height={124} />
            </motion.div>

            <div className="relative z-10 mt-8 grid w-full grid-cols-3 gap-2 border-t border-slate-200/80 pt-5 text-center dark:border-white/[0.08]">
              <div className="flex flex-col items-center gap-1">
                <Stethoscope className="h-4 w-4 text-[#0891B2] dark:text-[#00D2D3]" />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                  Salud integral
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <CalendarCheck2 className="h-4 w-4 text-[#0891B2] dark:text-[#00D2D3]" />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                  Hora puntual
                </span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-[#0891B2] dark:text-[#00D2D3]" />
                <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
                  Datos seguros
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
