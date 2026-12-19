"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/panel");
  }, [router]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#121316] px-4 text-white">
      <p className="text-sm font-medium text-neutral-300">
        Redirigiendo al panel de administración...
      </p>
    </main>
  );
}
