import { NextRequest, NextResponse } from 'next/server';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  conMayusculaInicial,
  fechaLarga,
  formatearFechaSantiago,
  formatearHoraSantiago,
} from '@/lib/fechas';
import { enviarCorreoConfirmacion } from '@/lib/notificaciones/correo';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: 'ID de cita requerido' }, { status: 400 });
  }

  try {
    const supabase = createAdminSupabaseClient();

    const { data: cita, error: errCita } = await supabase
      .from('citas')
      .select(`
        id, inicio, fin, estado, token_gestion,
        clientes ( nombre, correo )
      `)
      .eq('id', id)
      .maybeSingle();

    if (errCita) throw errCita;
    if (!cita) {
      return NextResponse.json({ error: 'Cita no encontrada' }, { status: 404 });
    }

    const cliente = Array.isArray(cita.clientes) ? cita.clientes[0] : cita.clientes;
    if (!cliente?.correo) {
      return NextResponse.json(
        { error: 'La cita no tiene un correo registrado para reenviar.' },
        { status: 400 },
      );
    }

    const fecha = formatearFechaSantiago(cita.inicio);
    const horaInicio = formatearHoraSantiago(cita.inicio);
    const horaFin = formatearHoraSantiago(cita.fin);
    const origin = req.nextUrl?.origin || 'http://localhost:3000';
    const urlGestion = `${origin}/cita/${cita.token_gestion}`;

    const resultado = await enviarCorreoConfirmacion({
      para: cliente.correo,
      nombreCliente: cliente.nombre ?? 'Cliente',
      fechaLegible: conMayusculaInicial(fechaLarga(fecha)),
      horaInicio,
      horaFin,
      urlGestion,
    });

    const { error: errNoti } = await supabase
      .from('notificaciones')
      .upsert(
        {
          cita_id: cita.id,
          tipo: 'confirmacion',
          canal: 'correo',
          estado: resultado.estado,
          detalle_error: resultado.detalleError,
          enviada_en: resultado.enviadaEn,
        },
        { onConflict: 'cita_id,tipo,canal' },
      );

    if (errNoti) {
      console.error('[POST /api/admin/citas/[id]/reenviar] upsert notificacion:', errNoti);
    }

    return NextResponse.json({
      ok: resultado.estado === 'enviado',
      estado: resultado.estado,
      detalleError: resultado.detalleError,
      enviadaEn: resultado.enviadaEn,
    });
  } catch (err) {
    console.error('[POST /api/admin/citas/[id]/reenviar]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
