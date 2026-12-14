import type { Metadata } from 'next';
import { FlujoReserva } from '@/components/reserva/FlujoReserva';

export const metadata: Metadata = {
  title: 'Reserva tu cita',
  description: 'Elige fecha y hora para tu cita.',
};

export default function ReservarPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-6 pb-0 sm:max-w-2xl sm:px-6 sm:pt-10 sm:pb-10 lg:max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">📅 Reserva tu cita</h1>
      <FlujoReserva />
    </main>
  );
}
