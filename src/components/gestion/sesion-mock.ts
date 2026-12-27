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
    let supabase;
    try {
      supabase = createBrowserSupabaseClient();
    } catch (err) {
      console.warn(
        err instanceof Error
          ? err.message
          : "Supabase no está configurado en .env.local."
      );
      queueMicrotask(() => {
        if (!activo) return;
        setEstado({ hidratado: true, sesion: null });
      });
      return;
    }

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!activo) return;
        const user = data.user;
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
      })
      .catch(() => {
        if (!activo) return;
        setEstado({ hidratado: true, sesion: null });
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
  let supabase;
  try {
    supabase = createBrowserSupabaseClient();
  } catch {
    return {
      error:
        "Faltan las claves de Supabase en .env.local (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY).",
    };
  }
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
  let supabase;
  try {
    supabase = createBrowserSupabaseClient();
  } catch {
    return {
      error:
        "Faltan las claves de Supabase en .env.local (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY).",
    };
  }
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
  try {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
  } catch {
    // Si Supabase no está configurado en local, no hay sesión activa que cerrar.
  }
}
