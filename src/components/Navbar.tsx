"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { CalendarCheck2 } from "lucide-react";
import { RUTA_ADMIN, RUTA_AGENDAR } from "@/lib/datos";

export default function Navbar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/85 backdrop-blur-md">
      <motion.div
        style={{ scaleX }}
        className="h-[3px] w-full origin-left bg-[#00D2D3]"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-lg font-black tracking-tight text-[#121316]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#121316] text-[#00D2D3]">
            <CalendarCheck2 className="h-4 w-4" />
          </span>
          <span>AgendaSimple</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-neutral-600 md:flex">
          <a href="#sistema" className="transition-colors hover:text-[#121316]">
            Qué resuelve
          </a>
          <a href="#recorrido" className="transition-colors hover:text-[#121316]">
            Cómo funciona
          </a>
          <a href="#panel" className="transition-colors hover:text-[#121316]">
            Panel en vivo
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href={RUTA_ADMIN}
            className="hidden text-sm font-semibold text-neutral-600 transition-colors hover:text-[#121316] sm:inline-block"
          >
            Acceso admin
          </Link>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
            <Link
              href={RUTA_AGENDAR}
              className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-[#121316] px-4 py-2 text-xs font-bold text-[#00D2D3] transition-colors hover:bg-[#00D2D3] hover:text-[#121316] sm:min-h-[40px] sm:px-5 sm:text-sm"
            >
              Reservar hora
            </Link>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
