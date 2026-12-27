"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSesionAdmin } from "./sesion-mock";

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esLogin = pathname === "/admin/login";
  const { hidratado, sesion } = useSesionAdmin();

  useEffect(() => {
    if (!hidratado) return;

    if (!esLogin && !sesion) {
      window.location.replace("/admin/login");
      return;
    }

    if (esLogin && sesion) {
      router.replace("/admin/panel");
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
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
