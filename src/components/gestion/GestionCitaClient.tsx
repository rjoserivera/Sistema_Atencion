"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EstadoCita = "confirmada" | "cancelada" | "atendida";

interface DatosCita {
  id: string;
  token: string;
  estado: EstadoCita;
  nombre: string;
  fecha: string;
  hora: string;
  inicio: string;
}

type VistaUI =
  | { tipo: "cargando" }
  | { tipo: "error_token" }
  | { tipo: "cita"; datos: DatosCita }
  | { tipo: "cancelada_ok" }
  | { tipo: "plazo_vencido" };

export function GestionCitaClient({ token }: { token: string }) {
  const [vista, setVista] = useState<VistaUI>({ tipo: "cargando" });
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    document.title = "Gestionar mi cita · Sistema de Citas";
  }, []);

  useEffect(() => {
    fetch(`/api/citas/${encodeURIComponent(token)}`)
      .then((r) => {
        if (r.status === 404) { setVista({ tipo: "error_token" }); return null; }
        if (!r.ok) throw new Error("error_red");
        return r.json();
      })
      .then((json) => {
        if (!json) return;
        setVista({ tipo: "cita", datos: json.cita as DatosCita });
      })
      .catch(() => setVista({ tipo: "error_token" }));
  }, [token]);

  useEffect(() => {
    if (!modalAbierto) return;
    function alPresionarTecla(e: KeyboardEvent) {
      if (e.key === "Escape") setModalAbierto(false);
    }
    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
  }, [modalAbierto]);

  async function confirmarCancelacion() {
    if (vista.tipo !== "cita") return;
    setCancelando(true);
    try {
      const r = await fetch(`/api/citas/${encodeURIComponent(token)}`, { method: "DELETE" });
      if (r.status === 409) {
        setModalAbierto(false);
        setVista({ tipo: "plazo_vencido" });
        return;
      }
      if (!r.ok) throw new Error("error");
      setModalAbierto(false);
      setVista({ tipo: "cancelada_ok" });
    } catch {
      setModalAbierto(false);
    } finally {
      setCancelando(false);
    }
  }

  // ── Pantallas ──────────────────────────────────────────────────────────────

  if (vista.tipo === "cargando") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 dark:bg-[#0E1519]">
        <p className="text-sm text-[#5B6B79] dark:text-[#9AACB8]">Cargando tu cita…</p>
      </main>
    );
  }

  if (vista.tipo === "error_token") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <section className="w-full max-w-md rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]">
          <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318] dark:bg-[#2C1615] dark:text-[#F97066]">
            Enlace no válido
          </span>
          <h1 className="mt-4 text-2xl font-semibold">No encontramos esta cita</h1>
          <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
            El enlace de gestión (<code className="font-mono">{token}</code>) es inválido o ya expiró.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/reservar" className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#0F4C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B42] dark:bg-[#1F7A87]">
              Ir a reservar
            </Link>
            <Link href="/" className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#C3CCD5] px-4 py-3 text-sm font-semibold transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:hover:bg-[#1F2F38]">
              Volver al inicio
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (vista.tipo === "cancelada_ok") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <section className="w-full max-w-md rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]">
          <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318] dark:bg-[#2C1615] dark:text-[#F97066]">
            Cita cancelada
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Cita cancelada correctamente</h1>
          <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
            Tu bloque horario quedó liberado. Puedes agendar una nueva hora cuando quieras.
          </p>
          <div className="mt-6">
            <Link href="/reservar" className="inline-flex w-full items-center justify-center rounded-lg bg-[#0F4C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B42] dark:bg-[#1F7A87]">
              Reservar nueva hora
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (vista.tipo === "plazo_vencido") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <section className="w-full max-w-md rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]">
          <span className="inline-flex items-center rounded-full bg-[#FFFAEB] px-3 py-1 text-xs font-semibold text-[#B54708] dark:bg-[#2C1C09] dark:text-[#FEC84B]">
            Plazo vencido
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Ya no puedes cancelar esta cita</h1>
          <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
            Solo puedes cancelar con al menos 2 horas de anticipación. Para asistencia comunícate directamente.
          </p>
          <div className="mt-6">
            <Link href="/" className="inline-flex w-full items-center justify-center rounded-lg border border-[#C3CCD5] px-4 py-3 text-sm font-semibold transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:hover:bg-[#1F2F38]">
              Volver al inicio
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // ── Vista principal de la cita ─────────────────────────────────────────────

  const { datos } = vista;
  const estaCancelada = datos.estado === "cancelada" || datos.estado === "atendida";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-3 inline-block py-2 text-sm font-medium text-[#0F4C55] hover:underline dark:text-[#6CC0CC]">
          ‹ Volver al inicio
        </Link>

        <section className="rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#5B6B79] dark:text-[#9AACB8]">
                Gestión de cita
              </p>
              <h1 className="mt-1 text-2xl font-semibold">Tu cita</h1>
            </div>
            <span className={estaCancelada
              ? "inline-flex items-center rounded-full bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318] dark:bg-[#2C1615] dark:text-[#F97066]"
              : "inline-flex items-center rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647] dark:bg-[#0D2E20] dark:text-[#6CE9A6]"
            }>
              {estaCancelada ? datos.estado.charAt(0).toUpperCase() + datos.estado.slice(1) : "Confirmada"}
            </span>
          </div>

          <dl className="mt-6 divide-y divide-[#E5EBEF] rounded-lg border border-[#E5EBEF] bg-[#F9FBFC] dark:divide-[#24323C] dark:border-[#24323C] dark:bg-[#0E1519]">
            {[
              { label: "Nombre", value: datos.nombre },
              { label: "Fecha", value: datos.fecha },
              { label: "Hora", value: `${datos.hora} hrs (30 minutos)` },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-[#5B6B79] dark:text-[#9AACB8]">{label}</dt>
                <dd className="font-medium text-right">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-[#5B6B79] dark:text-[#9AACB8]">Código</dt>
              <dd className="font-mono text-xs text-[#5B6B79] dark:text-[#9AACB8]">{datos.token}</dd>
            </div>
          </dl>

          {!estaCancelada && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/reservar"
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#0F4C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C55] dark:bg-[#1F7A87] dark:hover:bg-[#2A8896]"
              >
                Reagendar
              </Link>
              <button
                type="button"
                onClick={() => setModalAbierto(true)}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#F04438]/40 bg-white px-4 py-3 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318] dark:border-[#7A271A] dark:bg-[#162027] dark:text-[#F97066] dark:hover:bg-[#2C1615]"
              >
                Cancelar
              </button>
            </div>
          )}
        </section>
      </div>

      {modalAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-cancelar"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-xl dark:border-[#2A3944] dark:bg-[#162027]">
            <h2 id="titulo-modal-cancelar" className="text-lg font-semibold">
              ¿Cancelar tu cita?
            </h2>
            <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
              Vas a cancelar la cita de <strong>{datos.nombre}</strong> para el{" "}
              <strong>{datos.fecha}</strong> a las <strong>{datos.hora}</strong>. Esta acción liberará el horario.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                disabled={cancelando}
                className="rounded-lg border border-[#C3CCD5] px-4 py-2.5 text-sm font-medium transition hover:bg-[#F3F5F7] disabled:opacity-50 dark:border-[#34454F] dark:hover:bg-[#1F2F38]"
              >
                Mantener cita
              </button>
              <button
                type="button"
                onClick={confirmarCancelacion}
                disabled={cancelando}
                className="rounded-lg bg-[#B42318] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#912018] disabled:opacity-50 dark:bg-[#D92D20]"
              >
                {cancelando ? "Cancelando…" : "Sí, cancelar cita"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
