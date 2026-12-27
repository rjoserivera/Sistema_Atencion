"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RUTA_ADMIN, RUTA_AGENDAR } from "@/lib/datos";

export default function Closing() {
  return (
    <section className="bg-white py-16 transition-colors md:py-24 dark:bg-[#09090B]">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="grid items-center gap-10 rounded-3xl bg-[#00D2D3] p-8 text-[#121316] md:p-14 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-7">
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
              Agenda tu próxima consulta en Centro Ser.
            </h2>
            <p className="max-w-xl text-base font-medium text-[#121316]/85">
              Elige el día y horario que más te acomode. Te acompañamos desde la confirmación
              hasta el recordatorio previo a tu atención médica.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href={RUTA_AGENDAR}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#121316] px-6 py-3 text-sm font-bold text-[#00D2D3] hover:bg-neutral-800"
                >
                  Reservar mi hora
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <Link
                href={RUTA_ADMIN}
                className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#121316] px-6 py-3 text-sm font-bold text-[#121316] hover:bg-[#121316] hover:text-white"
              >
                Entrar al panel admin
              </Link>
            </div>
          </div>

          <dl className="grid gap-3 lg:col-span-5">
            <div className="rounded-2xl bg-[#121316]/10 p-4">
              <dt className="font-mono text-xs font-bold uppercase">Sin choques</dt>
              <dd className="mt-1 text-sm font-bold">
                Cada bloque se reserva para una sola persona
              </dd>
            </div>
            <div className="rounded-2xl bg-[#121316]/10 p-4">
              <dt className="font-mono text-xs font-bold uppercase">Recordatorios</dt>
              <dd className="mt-1 text-sm font-bold">
                Correo al confirmar + WhatsApp 24 h y 2 h antes
              </dd>
            </div>
            <div className="rounded-2xl bg-[#121316]/10 p-4">
              <dt className="font-mono text-xs font-bold uppercase">Privacidad</dt>
              <dd className="mt-1 text-sm font-bold">
                Acceso protegido y resguardo de datos personales
              </dd>
            </div>
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
