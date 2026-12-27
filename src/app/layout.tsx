import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/LenisProvider";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Centro Ser · Sistema de Agendamiento de Citas",
  description:
    "Reserva tu hora en línea sin choques de horario, con confirmación por correo, recordatorios por WhatsApp y panel en tiempo real.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-type="software"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white text-[#121316] transition-colors selection:bg-[#00D2D3] selection:text-[#121316] dark:bg-[#09090B] dark:text-zinc-100"
      >
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
