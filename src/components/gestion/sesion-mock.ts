"use client";

import { useMemo, useSyncExternalStore } from "react";

export interface SesionAdminMock {
  correo: string;
  nombre: string;
  iniciadaEn: string;
}

export const CLAVE_SESION_ADMIN = "sistema_atencion_admin_sesion";
const EVENTO_SESION = "sistema-atencion-sesion-cambio";

export const CREDENCIALES_DEMO = {
  correo: "admin@negocio.cl",
  clave: "admin123",
} as const;

function parsearSesion(raw: string | null): SesionAdminMock | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SesionAdminMock>;
    if (!parsed || typeof parsed.correo !== "string" || !parsed.correo) {
      return null;
    }
    return {
      correo: parsed.correo,
      nombre: typeof parsed.nombre === "string" ? parsed.nombre : "Administrador",
      iniciadaEn:
        typeof parsed.iniciadaEn === "string"
          ? parsed.iniciadaEn
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function suscribirSesion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENTO_SESION, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENTO_SESION, onChange);
  };
}

function obtenerRawSesion(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CLAVE_SESION_ADMIN);
  } catch {
    return null;
  }
}

function suscribirVacio(): () => void {
  return () => {};
}

export function useSesionAdmin(): {
  hidratado: boolean;
  sesion: SesionAdminMock | null;
} {
  const hidratado = useSyncExternalStore(
    suscribirVacio,
    () => true,
    () => false
  );
  const raw = useSyncExternalStore(
    suscribirSesion,
    obtenerRawSesion,
    () => null
  );
  const sesion = useMemo(() => parsearSesion(raw), [raw]);

  return { hidratado, sesion };
}

export function guardarSesionAdmin(correo: string): SesionAdminMock {
  const sesion: SesionAdminMock = {
    correo,
    nombre: "Administrador Demo",
    iniciadaEn: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLAVE_SESION_ADMIN, JSON.stringify(sesion));
      window.dispatchEvent(new Event(EVENTO_SESION));
    } catch {
      // Ignorar errores de almacenamiento (modo privado restrictivo)
    }
  }

  return sesion;
}

export function cerrarSesionAdmin(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(CLAVE_SESION_ADMIN);
    window.dispatchEvent(new Event(EVENTO_SESION));
  } catch {
    // Ignorar errores de almacenamiento
  }
}
