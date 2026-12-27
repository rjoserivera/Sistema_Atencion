"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
      <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1A1C20] px-6 py-4 shadow-xl">
          <Loader2 className="h-4 w-4 animate-spin text-[#00D2D3]" />
          <p className="text-sm font-medium text-neutral-200">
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
