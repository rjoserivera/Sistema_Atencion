import type { Metadata } from 'next';
import { AdminPanelClient } from '@/components/admin/AdminPanelClient';
import { CITAS_MOCK } from '@/components/admin/mockData';

export const metadata: Metadata = {
  title: 'Panel de citas | Administración',
  description:
    'Panel administrativo para visualizar el resumen diario y gestionar citas agendadas.',
};

/**
 * Ruta `/admin/panel` (M06).
 * Etapa 1 (3.B1 – 3.B4): layout administrativo, resumen del día, filtros, listado responsivo,
 * estado de avisos y acciones simuladas con datos ficticios.
 */
export default function AdminPanelPage() {
  return <AdminPanelClient citasIniciales={CITAS_MOCK} />;
}
