import Link from "next/link";
import { RUTA_ADMIN, RUTA_AGENDAR } from "@/lib/datos";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function Footer() {
  return (
    <footer className="bg-[#121316] py-12 text-neutral-400">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2">
        <div>
          <Link href="/" aria-label="Centro Ser - Inicio" className="inline-flex">
            <BrandLogo tone="dark" height={30} />
          </Link>
          <p className="mt-2 max-w-md text-sm">
            Centro médico integral con reserva de horas en línea, confirmación inmediata por
            correo y recordatorios por WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-x-6 gap-y-2 text-sm font-semibold md:justify-end">
          <Link href="/" className="hover:text-[#00D2D3]">
            Inicio
          </Link>
          <Link href={RUTA_AGENDAR} className="hover:text-[#00D2D3]">
            Reservar hora
          </Link>
          <Link href={RUTA_ADMIN} className="hover:text-[#00D2D3]">
            Iniciar sesión
          </Link>
        </div>

        <p className="border-t border-white/10 pt-6 text-xs md:col-span-2">
          Protección de datos conforme a la Ley 21.719.
        </p>
      </div>
    </footer>
  );
}
