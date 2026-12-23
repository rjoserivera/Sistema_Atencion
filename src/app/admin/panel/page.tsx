import type { Metadata } from 'next';
import { AdminPanelClient } from '@/components/admin/AdminPanelClient';
import { type CitaPanelItem } from '@/components/admin/mockData';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

export const metadata: Metadata = {
  title: 'Panel de citas | Administración',
  description:
    'Panel administrativo para visualizar el resumen diario y gestionar citas agendadas.',
};

async function obtenerCitas(): Promise<CitaPanelItem[]> {
  const supabase = createAdminSupabaseClient();

  const { data, error } = await supabase
    .from('citas')
    .select(`
      id, cliente_id, inicio, fin, estado, token_gestion, creada_en,
      clientes ( id, nombre, telefono, correo, acepta_avisos ),
      notificaciones ( id, cita_id, tipo, canal, estado, detalle_error, enviada_en )
    `)
    .order('inicio', { ascending: true });

  if (error || !data) {
    console.error('AdminPanelPage obtenerCitas:', error);
    return [];
  }

  return data.map((cita) => {
    const cliente = Array.isArray(cita.clientes) ? cita.clientes[0] : cita.clientes;
    const notificaciones = Array.isArray(cita.notificaciones) ? cita.notificaciones : [];

    return {
      id: cita.id,
      cliente_id: cita.cliente_id,
      inicio: cita.inicio,
      fin: cita.fin,
      estado: cita.estado as CitaPanelItem['estado'],
      token_gestion: cita.token_gestion,
      creada_en: cita.creada_en,
      cliente: {
        id: cliente?.id ?? '',
        nombre: cliente?.nombre ?? 'Sin nombre',
        telefono: cliente?.telefono ?? '',
        correo: cliente?.correo ?? '',
        acepta_avisos: cliente?.acepta_avisos ?? false,
      },
      notificaciones: notificaciones.map((n) => ({
        id: n.id,
        cita_id: n.cita_id,
        tipo: n.tipo,
        canal: n.canal,
        estado: n.estado,
        detalle_error: n.detalle_error,
        enviada_en: n.enviada_en,
      })),
    } as CitaPanelItem;
  });
}

export default async function AdminPanelPage() {
  const citas = await obtenerCitas();
  return <AdminPanelClient citasIniciales={citas} />;
}
