"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
<<<<<<< HEAD
import { Loader2 } from "lucide-react";
import { useSesionAdmin } from "./sesion-mock";
=======
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esLogin = pathname === "/admin/login";
  const [verificando, setVerificando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

<<<<<<< HEAD
    if (!esLogin && !sesion) {
      router.replace("/admin/login");
    }
  }, [esLogin, hidratado, router, sesion]);
=======
    supabase.auth.getUser().then(({ data: { user } }) => {
      setAutenticado(!!user);
      setVerificando(false);

      if (user && esLogin) router.replace("/admin/panel");
      if (!user && !esLogin) router.replace("/admin/login");
    });
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const hayUsuario = !!session?.user;
      setAutenticado(hayUsuario);
      if (!hayUsuario && !esLogin) router.replace("/admin/login");
    });

    return () => listener.subscription.unsubscribe();
  }, [esLogin, router]);

  if (!esLogin && (verificando || !autenticado)) {
    return (
<<<<<<< HEAD
      <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1A1C20] px-6 py-4 shadow-xl">
          <Loader2 className="h-4 w-4 animate-spin text-[#00D2D3]" />
          <p className="text-sm font-medium text-neutral-200">
            {hidratado && !sesion
              ? "Sin sesión activa. Redirigiendo al login..."
              : "Verificando sesión de administrador..."}
=======
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <div className="rounded-xl border border-[#D5DCE3] bg-white px-6 py-5 text-center shadow-sm dark:border-[#2A3944] dark:bg-[#162027]">
          <p className="text-sm font-medium">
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
