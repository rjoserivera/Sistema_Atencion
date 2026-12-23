"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const esLogin = pathname === "/admin/login";
  const [verificando, setVerificando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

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
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <div className="rounded-xl border border-[#D5DCE3] bg-white px-6 py-5 text-center shadow-sm dark:border-[#2A3944] dark:bg-[#162027]">
          <p className="text-sm font-medium">
            {verificando
              ? "Verificando sesión de administrador..."
              : "Sin sesión activa. Redirigiendo..."}
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
