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
      router.replace("/admin/login");
    }
  }, [esLogin, hidratado, router, sesion]);

  if (!esLogin && (!hidratado || !sesion)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1A1C20] px-6 py-4 shadow-xl">
          <Loader2 className="h-4 w-4 animate-spin text-[#00D2D3]" />
          <p className="text-sm font-medium text-neutral-200">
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
