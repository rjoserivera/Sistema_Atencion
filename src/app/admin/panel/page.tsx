<<<<<<< HEAD
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  cerrarSesionAdmin,
  useSesionAdmin,
} from "@/components/gestion/sesion-mock";

export default function AdminPanelPlaceholderPage() {
  const router = useRouter();
  const { sesion } = useSesionAdmin();

  useEffect(() => {
    document.title = "Panel administrador · Sistema de Citas";
  }, []);

  function manejarCerrarSesion() {
    cerrarSesionAdmin();
    router.replace("/admin/login");
  }

  return (
    <main className="min-h-dvh bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm dark:border-[#2A3944] dark:bg-[#162027]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0F4C55] dark:text-[#6CC0CC]">
              M06 · Panel de administración (vista previa mock)
            </p>
            <h1 className="mt-1 text-2xl font-semibold">
              Bienvenido al panel de citas
            </h1>
            {sesion && (
              <p className="mt-1 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
                Sesión simulada activa como <strong>{sesion.correo}</strong>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={manejarCerrarSesion}
            className="rounded-lg border border-[#C3CCD5] px-4 py-2.5 text-sm font-semibold text-[#14202B] transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:text-[#E6EDF1] dark:hover:bg-[#1F2F38]"
          >
            Cerrar sesión
          </button>
        </header>

        <section className="rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm dark:border-[#2A3944] dark:bg-[#162027]">
          <h2 className="text-lg font-semibold">
            Protección de ruta activa (<code className="font-mono">/admin/*</code>)
          </h2>
          <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
            Esta pantalla es un marcador temporal para comprobar la redirección
            simulada desde <code className="font-mono">/admin/login</code> y la
            protección básica con <code className="font-mono">localStorage</code>{" "}
            antes de integrar el panel definitivo (M06) y Supabase Auth.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/cita/demo-123"
              className="rounded-lg bg-[#0F4C55] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3B42] dark:bg-[#1F7A87] dark:hover:bg-[#2A8896]"
            >
              Probar M04 (/cita/demo-123)
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-[#C3CCD5] px-4 py-2.5 text-sm font-semibold text-[#14202B] transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:text-[#E6EDF1] dark:hover:bg-[#1F2F38]"
            >
              Volver al inicio
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
=======
import type { Metadata } from 'next';
import { AdminPanelClient } from '@/components/admin/AdminPanelClient';
import { CITAS_MOCK } from '@/components/admin/mockData';

export const metadata: Metadata = {
  title: 'Panel de citas | Administración',
  description:
    'Panel administrativo para visualizar el resumen diario y gestionar citas agendadas.',
};

/**
 * Ruta `/admin/panel` (M06).
 * Etapa 1 (3.B1 – 3.B4): layout administrativo, resumen del día, filtros, listado responsivo,
 * estado de avisos y acciones simuladas con datos ficticios.
 */
export default function AdminPanelPage() {
  return <AdminPanelClient citasIniciales={CITAS_MOCK} />;
>>>>>>> origin/fredyc/15-12-2026/panel-admin
}
