import { Suspense, type ReactNode } from "react";
import { AdminAuthGuard } from "@/components/gestion/AdminAuthGuard";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
          <p className="text-sm font-medium text-neutral-300">
            Cargando módulo administrativo...
          </p>
        </main>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
