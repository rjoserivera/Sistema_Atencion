"use client";

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export interface SesionAdmin {
  id: string;
  correo: string;
  nombre: string;
  iniciadaEn: string;
}

/**
 * Hook que escucha la sesión real de Supabase Auth en el navegador.
 */
export function useSesionAdmin(): {
  hidratado: boolean;
  sesion: SesionAdmin | null;
} {
  const [estado, setEstado] = useState<{
    hidratado: boolean;
    sesion: SesionAdmin | null;
  }>({ hidratado: false, sesion: null });

  useEffect(() => {
    let activo = true;
    const supabase = createBrowserSupabaseClient();

    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return;
      const user = data.session?.user;
      setEstado({
        hidratado: true,
        sesion: user
          ? {
              id: user.id,
              correo: user.email ?? "",
              nombre:
                (user.user_metadata?.nombre as string | undefined) ??
                "Administrador",
              iniciadaEn: user.last_sign_in_at ?? new Date().toISOString(),
            }
          : null,
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!activo) return;
      const user = session?.user;
      setEstado({
        hidratado: true,
        sesion: user
          ? {
              id: user.id,
              correo: user.email ?? "",
              nombre:
                (user.user_metadata?.nombre as string | undefined) ??
                "Administrador",
              iniciadaEn: user.last_sign_in_at ?? new Date().toISOString(),
            }
          : null,
      });
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  return estado;
}

/**
 * Inicia sesión con correo y contraseña usando Supabase Auth.
 */
export async function iniciarSesionAdmin(
  correo: string,
  clave: string
): Promise<{ error?: string; nombre?: string }> {
  const supabase = createBrowserSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo.trim(),
    password: clave,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("invalid login credentials")) {
      return { error: "Correo o contraseña incorrectos." };
    }
    if (msg.includes("email not confirmed")) {
      return { error: "Tu cuenta aún no ha confirmado el correo electrónico." };
    }
    return { error: "No pudimos iniciar sesión. Intenta nuevamente." };
  }

  const user = data.user;
  const nombre =
    (user?.user_metadata?.nombre as string | undefined)?.trim() ||
    user?.email ||
    correo.trim();

  return { nombre };
}

/**
 * Envía un correo de recuperación de contraseña usando Supabase Auth.
 */
export async function solicitarRecuperacionClave(
  correo: string
): Promise<{ error?: string }> {
  const supabase = createBrowserSupabaseClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/admin/login`
      : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(
    correo.trim(),
    redirectTo ? { redirectTo } : undefined
  );

  if (error) {
    return {
      error: "No pudimos enviar el correo de recuperación. Intenta en unos minutos.",
    };
  }

  return {};
}

/**
 * Cierra la sesión activa en Supabase Auth.
 */
export async function cerrarSesionAdmin(): Promise<void> {
  const supabase = createBrowserSupabaseClient();
  await supabase.auth.signOut();
}
