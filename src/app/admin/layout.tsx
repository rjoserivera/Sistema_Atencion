import { Suspense, type ReactNode } from "react";
import { AdminAuthGuard } from "@/components/gestion/AdminAuthGuard";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#F3F5F7] px-4 text-[#14202B] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
          <p className="text-sm font-medium">Cargando módulo administrativo...</p>
        </main>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
