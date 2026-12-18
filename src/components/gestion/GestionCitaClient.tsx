"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface CitaMock {
  nombre: string;
  fecha: string;
  hora: string;
  duracion: string;
  correo: string;
  estadoInicial: "confirmada" | "cancelada";
}

function obtenerCitaFicticia(token: string): CitaMock | null {
  const normalizado = token.trim().toLowerCase();

  if (!normalizado || normalizado === "invalido" || normalizado === "expirado") {
    return null;
  }

  if (normalizado === "cancelada") {
    return {
      nombre: "Luis Soto",
      fecha: "Martes 22 de diciembre de 2026",
      hora: "11:30",
      duracion: "30 minutos",
      correo: "luis.soto@ejemplo.cl",
      estadoInicial: "cancelada",
    };
  }

  return {
    nombre: "Ana Pérez",
    fecha: "Lunes 21 de diciembre de 2026",
    hora: "10:00",
    duracion: "30 minutos",
    correo: "ana.perez@ejemplo.cl",
    estadoInicial: "confirmada",
  };
}

export function GestionCitaClient({ token }: { token: string }) {
  const cita = obtenerCitaFicticia(token);
  const [estado, setEstado] = useState<"confirmada" | "cancelada">(
    cita?.estadoInicial ?? "confirmada"
  );
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    document.title = "Gestionar mi cita · Sistema de Citas";
  }, []);

  useEffect(() => {
    if (!modalAbierto) return;
    function alPresionarTecla(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setModalAbierto(false);
      }
    }
    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
  }, [modalAbierto]);

  function confirmarCancelacion() {
    setEstado("cancelada");
    setModalAbierto(false);
  }

  if (!cita) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
        <section className="w-full max-w-md rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]">
          <span className="inline-flex items-center rounded-full bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318] dark:bg-[#2C1615] dark:text-[#F97066]">
            Enlace no válido
          </span>
          <h1 className="mt-4 text-2xl font-semibold">
            No encontramos esta cita
          </h1>
          <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
            El enlace de gestión (<code className="font-mono">{token}</code>) es
            inválido o ya expiró. Si necesitas una atención, puedes agendar una
            nueva hora.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/reservar"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#0F4C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0B3B42] dark:bg-[#1F7A87] dark:hover:bg-[#2A8896]"
            >
              Ir a reservar
            </Link>
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#C3CCD5] px-4 py-3 text-sm font-semibold text-[#14202B] transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:text-[#E6EDF1] dark:hover:bg-[#1F2F38]"
            >
              Volver al inicio
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const estaCancelada = estado === "cancelada";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 py-10 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-3 inline-block py-2 text-sm font-medium text-[#0F4C55] hover:underline dark:text-[#6CC0CC]"
        >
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

            <span
              className={
                estaCancelada
                  ? "inline-flex items-center rounded-full bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318] dark:bg-[#2C1615] dark:text-[#F97066]"
                  : "inline-flex items-center rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647] dark:bg-[#0D2E20] dark:text-[#6CE9A6]"
              }
            >
              {estaCancelada ? "Cita cancelada" : "Confirmada"}
            </span>
          </div>

          {estaCancelada && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-[#F4C7C3] bg-[#FEF3F2] p-4 text-sm text-[#B42318] dark:border-[#7A271A] dark:bg-[#2C1615] dark:text-[#F97066]"
            >
              <p className="font-semibold">Cita cancelada</p>
              <p className="mt-1 text-xs">
                Tu bloque horario quedó liberado (simulación local). Si deseas
                una nueva atención, puedes reagendar cuando quieras.
              </p>
            </div>
          )}

          <dl className="mt-6 divide-y divide-[#E5EBEF] rounded-lg border border-[#E5EBEF] bg-[#F9FBFC] dark:divide-[#24323C] dark:border-[#24323C] dark:bg-[#0E1519]">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-[#5B6B79] dark:text-[#9AACB8]">Nombre</dt>
              <dd className="font-medium text-right">{cita.nombre}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-[#5B6B79] dark:text-[#9AACB8]">Fecha</dt>
              <dd className="font-medium text-right">{cita.fecha}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-[#5B6B79] dark:text-[#9AACB8]">Hora</dt>
              <dd className="font-medium text-right">
                {cita.hora} hrs ({cita.duracion})
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="text-[#5B6B79] dark:text-[#9AACB8]">Código</dt>
              <dd className="font-mono text-xs text-[#5B6B79] dark:text-[#9AACB8]">
                {token}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-[#5B6B79] dark:text-[#9AACB8]">
            Vista previa con datos ficticios (sin conexión a base de datos).
          </p>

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
              disabled={estaCancelada}
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#F04438]/40 bg-white px-4 py-3 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEF3F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#7A271A] dark:bg-[#162027] dark:text-[#F97066] dark:hover:bg-[#2C1615]"
            >
              {estaCancelada ? "Cancelada" : "Cancelar"}
            </button>
          </div>
        </section>
      </div>

      {/* Modal de confirmación para cancelar */}
      {modalAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-cancelar"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#D5DCE3] bg-white p-6 shadow-xl dark:border-[#2A3944] dark:bg-[#162027]">
            <h2
              id="titulo-modal-cancelar"
              className="text-lg font-semibold text-[#14202B] dark:text-[#E6EDF1]"
            >
              ¿Cancelar tu cita?
            </h2>
            <p className="mt-2 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
              Vas a cancelar la cita de <strong>{cita.nombre}</strong> para el{" "}
              <strong>{cita.fecha}</strong> a las <strong>{cita.hora}</strong>.
              Esta acción liberará el horario.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="rounded-lg border border-[#C3CCD5] px-4 py-2.5 text-sm font-medium text-[#14202B] transition hover:bg-[#F3F5F7] dark:border-[#34454F] dark:text-[#E6EDF1] dark:hover:bg-[#1F2F38]"
              >
                Mantener cita
              </button>
              <button
                type="button"
                onClick={confirmarCancelacion}
                className="rounded-lg bg-[#B42318] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#912018] dark:bg-[#D92D20] dark:hover:bg-[#B42318]"
              >
                Sí, cancelar cita
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
