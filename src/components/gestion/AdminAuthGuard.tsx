"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSesionAdmin } from "./sesion-mock";

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esLogin = pathname === "/admin/login";
  const { hidratado, sesion } = useSesionAdmin();

  useEffect(() => {
    if (!hidratado) return;

    if (esLogin && sesion) {
      router.replace("/admin/panel");
      return;
    }

    if (!esLogin && !sesion) {
      router.replace("/admin/login");
    }
  }, [esLogin, hidratado, router, sesion]);

  if (!esLogin && (!hidratado || !sesion)) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <div className="rounded-xl border border-[#D5DCE3] bg-white px-6 py-5 text-center shadow-sm dark:border-[#2A3944] dark:bg-[#162027]">
          <p className="text-sm font-medium">
            {hidratado && !sesion
              ? "Sin sesión activa. Redirigiendo a iniciar sesión..."
              : "Verificando sesión de administrador..."}
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
