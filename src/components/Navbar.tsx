"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { LayoutDashboard, Moon, Sun } from "lucide-react";
import { RUTA_ADMIN, RUTA_AGENDAR } from "@/lib/datos";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function Navbar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [oscuro, setOscuro] = useState(false);
  const [adminActivo, setAdminActivo] = useState<{
    nombre: string;
    iniciales: string;
  } | null>(null);

  useEffect(() => {
    const guardado = window.localStorage.getItem("agendasimple-tema");
    const prefiereOscuro =
      guardado === "dark" ||
      (!guardado && window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.classList.toggle("dark", prefiereOscuro);
    const frame = requestAnimationFrame(() => setOscuro(prefiereOscuro));
    return () => cancelAnimationFrame(frame);
  }, []);

  function alternarTema() {
    const siguiente = !oscuro;
    setOscuro(siguiente);
    document.documentElement.classList.toggle("dark", siguiente);
    window.localStorage.setItem("agendasimple-tema", siguiente ? "dark" : "light");
  }

  useEffect(() => {
    let activo = true;
    let supabase;
    try {
      supabase = createBrowserSupabaseClient();
    } catch {
      return;
    }

    function actualizarUsuario(
      user: { email?: string; user_metadata?: Record<string, unknown> } | null | undefined,
    ) {
      if (!activo) return;
      if (!user) {
        setAdminActivo(null);
        return;
      }
      const nombre =
        (typeof user.user_metadata?.nombre === "string" &&
          user.user_metadata.nombre.trim()) ||
        user.email?.split("@")[0] ||
        "Admin";
      const iniciales =
        nombre
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() ?? "")
          .join("") || "A";
      setAdminActivo({ nombre, iniciales });
    }

    supabase.auth
      .getUser()
      .then(({ data }) => actualizarUsuario(data.user))
      .catch(() => actualizarUsuario(null));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      actualizarUsuario(session?.user ?? null);
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/85 backdrop-blur-md transition-colors dark:border-white/[0.08] dark:bg-[#09090B]/85">
      <motion.div
        style={{ scaleX }}
        className="h-[3px] w-full origin-left bg-[#00D2D3]"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <Link
          href="/"
          aria-label="Centro Ser - Inicio"
          className="inline-flex items-center"
        >
          <BrandLogo height={30} />
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={alternarTema}
            aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={oscuro ? "Modo claro" : "Modo oscuro"}
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#121316] dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {oscuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {adminActivo ? (
            <Link
              href="/admin/panel"
              title={`Sesión iniciada como ${adminActivo.nombre}`}
              className="hidden items-center gap-2 rounded-full border border-[#00D2D3]/45 bg-[#00D2D3]/10 py-1 pr-3 pl-1 text-xs font-bold text-[#121316] transition-colors hover:bg-[#00D2D3]/20 sm:inline-flex dark:text-zinc-100"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#121316] text-[10px] font-bold text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]">
                {adminActivo.iniciales}
              </span>
              <span className="inline-flex items-center gap-1">
                <LayoutDashboard className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#00D2D3]" />
                Ir al panel
              </span>
            </Link>
          ) : (
            <Link
              href={RUTA_ADMIN}
              className="hidden text-sm font-semibold text-neutral-600 transition-colors hover:text-[#121316] sm:inline-block dark:text-zinc-300 dark:hover:text-white"
            >
              Iniciar sesión
            </Link>
          )}

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
            <Link
              href={RUTA_AGENDAR}
              className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-full bg-[#121316] px-4 py-2 text-xs font-bold text-[#00D2D3] transition-colors hover:bg-[#00D2D3] hover:text-[#121316] sm:min-h-[40px] sm:px-5 sm:text-sm dark:bg-[#00D2D3] dark:text-[#121316] dark:hover:bg-white"
            >
              Reservar hora
            </Link>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
