"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
<<<<<<< HEAD
import { useSesionAdmin } from "./sesion-mock";
=======
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esLogin = pathname === "/admin/login";
  const { hidratado, sesion } = useSesionAdmin();

  useEffect(() => {
    if (!hidratado) return;

<<<<<<< HEAD
    if (!esLogin && !sesion) {
      router.replace("/admin/login");
    }
  }, [esLogin, hidratado, router, sesion]);

  if (!esLogin && (!hidratado || !sesion)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-4 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-white/[0.08] dark:bg-[#111113]">
          <Loader2 className="h-4 w-4 animate-spin text-teal-600 dark:text-teal-400" />
          <p className="text-sm font-medium text-slate-700 dark:text-zinc-200">
            {hidratado && !sesion
              ? "Sin sesión activa. Redirigiendo al login..."
              : "Verificando sesión de administrador..."}
=======
    supabase.auth.getUser().then(({ data: { user } }) => {
      setAutenticado(!!user);
      setVerificando(false);

      if (user && esLogin) router.replace("/admin/panel");
      if (!user && !esLogin) router.replace("/admin/login");
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const hayUsuario = !!session?.user;
      setAutenticado(hayUsuario);
      if (!hayUsuario && !esLogin) router.replace("/admin/login");
    });

    return () => listener.subscription.unsubscribe();
  }, [esLogin, router]);

  if (!esLogin && (verificando || !autenticado)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1A1C20] px-6 py-4 shadow-xl">
          <Loader2 className="h-4 w-4 animate-spin text-[#00D2D3]" />
          <p className="text-sm font-medium text-neutral-200">
            {verificando
              ? "Verificando sesión de administrador..."
              : "Sin sesión activa. Redirigiendo..."}
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
