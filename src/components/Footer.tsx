import Link from "next/link";
import { RUTA_ADMIN, RUTA_AGENDAR } from "@/lib/datos";

export default function Footer() {
  return (
    <footer className="bg-[#121316] py-12 text-neutral-400">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2">
        <div>
          <strong className="block text-lg font-black text-white">AgendaSimple</strong>
          <p className="mt-1 max-w-md text-sm">
            Sistema de Agendamiento de Citas con control de disponibilidad, recordatorios
            automáticos y panel en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-x-6 gap-y-2 text-sm font-semibold md:justify-end">
          <a href="#sistema" className="hover:text-[#00D2D3]">
            Qué resuelve
          </a>
          <a href="#recorrido" className="hover:text-[#00D2D3]">
            Cómo funciona
          </a>
          <a href="#panel" className="hover:text-[#00D2D3]">
            Panel en vivo
          </a>
          <Link href={RUTA_AGENDAR} className="hover:text-[#00D2D3]">
            Reservar hora
          </Link>
          <Link href={RUTA_ADMIN} className="hover:text-[#00D2D3]">
            Acceso admin
          </Link>
        </div>

        <p className="border-t border-white/10 pt-6 text-xs md:col-span-2">
          Protección de datos conforme a la Ley 21.719.
        </p>
      </div>
    </footer>
  );
}
