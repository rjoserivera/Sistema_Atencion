import { Suspense } from "react";
import { GestionCitaClient } from "@/components/gestion/GestionCitaClient";

async function GestionCitaContenido({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <GestionCitaClient token={token} />;
}

export default function GestionCitaPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
          <p className="text-sm font-medium">Cargando detalle de la cita...</p>
        </main>
      }
    >
      <GestionCitaContenido params={params} />
    </Suspense>
  );
}
