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
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-[#FAFAFA]/85 backdrop-blur-md transition-colors dark:border-white/[0.07] dark:bg-[#09090B]/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-slate-900 dark:text-zinc-100"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950">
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
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  activo
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                {activo && (
                  <motion.span
                    layoutId={reducido ? undefined : "login-nav-underline"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute right-3.5 bottom-1 left-3.5 h-[2px] rounded-full bg-teal-600 dark:bg-teal-400"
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
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {oscuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Botón menú móvil */}
          <button
            type="button"
            onClick={() => setMenuAbierto((v) => !v)}
            aria-expanded={menuAbierto}
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 md:hidden dark:border-white/[0.09] dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
            className="overflow-hidden border-t border-slate-200/80 bg-[#FAFAFA] px-4 md:hidden dark:border-white/[0.07] dark:bg-[#09090B]"
          >
            <div className="grid gap-1 py-3">
              {NAV_LINKS.map((item) => {
                const activo = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuAbierto(false)}
                    className={`rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      activo
                        ? "bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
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
