"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarCheck2, Menu, Moon, Sun, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Inicio", href: "/" },
  { label: "Reservar", href: "/reservar" },
  { label: "Sistema", href: "/#sistema" },
  { label: "Iniciar sesión", href: "/admin/login" },
];

export function AdminLoginNavbar() {
  const pathname = usePathname();
  const reducido = useReducedMotion();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [oscuro, setOscuro] = useState(false);

  useEffect(() => {
    const guardado = window.localStorage.getItem("agendasimple-tema");
    const prefiereOscuro =
      guardado === "dark" ||
      (!guardado &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    document.documentElement.classList.toggle("dark", prefiereOscuro);
    const frame = requestAnimationFrame(() => setOscuro(prefiereOscuro));
    return () => cancelAnimationFrame(frame);
  }, []);

  function alternarTema() {
    const siguiente = !oscuro;
    setOscuro(siguiente);
    document.documentElement.classList.toggle("dark", siguiente);
    window.localStorage.setItem(
      "agendasimple-tema",
      siguiente ? "dark" : "light"
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/10 bg-white/90 backdrop-blur-md transition-colors dark:border-white/10 dark:bg-[#121316]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-lg font-black tracking-tight text-[#121316] dark:text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#121316] text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]">
            <CalendarCheck2 className="h-4 w-4" />
          </span>
          <span>AgendaSimple</span>
        </Link>

        {/* Enlaces simples y directos en escritorio */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const activo = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  activo
                    ? "text-[#121316] dark:text-white"
                    : "text-neutral-500 hover:text-[#121316] dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                {activo && (
                  <motion.span
                    layoutId={reducido ? undefined : "login-nav-underline"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute right-3.5 bottom-1 left-3.5 h-[2.5px] rounded-full bg-[#00D2D3]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Botón de modo oscuro */}
          <button
            type="button"
            onClick={alternarTema}
            aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={oscuro ? "Modo claro" : "Modo oscuro"}
            className="grid h-9 w-9 place-items-center rounded-lg border border-black/10 bg-white text-[#121316] transition-colors hover:border-[#00D2D3]/60 hover:bg-[#00D2D3]/10 dark:border-white/15 dark:bg-[#1C1F26] dark:text-[#00D2D3] dark:hover:bg-[#00D2D3]/15"
          >
            {oscuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Botón menú móvil */}
          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            className="grid h-9 w-9 place-items-center rounded-lg border border-black/10 bg-white text-[#121316] transition-colors hover:bg-neutral-100 md:hidden dark:border-white/15 dark:bg-[#1C1F26] dark:text-white dark:hover:bg-white/10"
          >
            {menuAbierto ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <AnimatePresence>
        {menuAbierto && (
          <motion.nav
            aria-label="Menú móvil"
            initial={reducido ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-black/10 bg-white px-4 md:hidden dark:border-white/10 dark:bg-[#121316]"
          >
            <div className="grid gap-1 py-3">
              {NAV_LINKS.map((item) => {
                const activo = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuAbierto(false)}
                    className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      activo
                        ? "bg-[#121316] text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]"
                        : "text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
