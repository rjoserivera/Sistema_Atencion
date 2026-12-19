"use client";

import { useEffect } from "react";
import { Sleuth404 } from "@/components/shared/Sleuth404";

export default function GlobalSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error capturado en la aplicación:", error);
  }, [error]);

  return (
    <Sleuth404
      titulo="Algo salió mal"
      subtitulo="No pudimos cargar esta sección. Puedes volver al inicio o reintentar."
      onReintentar={reset}
    />
  );
}
