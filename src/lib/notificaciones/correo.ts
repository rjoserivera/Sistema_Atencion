import {
  renderCorreoConfirmacion,
  type DatosCorreoConfirmacion,
} from '@/components/notificaciones';
import type { EstadoNotificacion } from '@/types';

const RESEND_API_URL = 'https://api.resend.com/emails';

export interface ResultadoEnvioCorreo {
  estado: EstadoNotificacion;
  detalleError: string | null;
  enviadaEn: string | null;
  providerId?: string;
}

export interface ParamsEnviarCorreoConfirmacion extends DatosCorreoConfirmacion {
  para: string;
}

/**
 * Envía el correo de confirmación usando la API REST de Resend (sin dependencias extra).
 * Nunca lanza excepción para cumplir RNF08 (un fallo de correo no debe romper la reserva).
 */
export async function enviarCorreoConfirmacion(
  params: ParamsEnviarCorreoConfirmacion,
): Promise<ResultadoEnvioCorreo> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    return {
      estado: 'pendiente',
      detalleError:
        'Resend no está configurado (faltan RESEND_API_KEY o EMAIL_FROM).',
      enviadaEn: null,
    };
  }

  const { subject, html, text } = renderCorreoConfirmacion({
    nombreCliente: params.nombreCliente,
    fechaLegible: params.fechaLegible,
    horaInicio: params.horaInicio,
    horaFin: params.horaFin,
    urlGestion: params.urlGestion,
    nombreNegocio: params.nombreNegocio,
  });

  try {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.para],
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const cuerpo = await response.text().catch(() => '');
      return {
        estado: 'fallido',
        detalleError: `Resend respondió HTTP ${response.status}${cuerpo ? `: ${cuerpo.slice(0, 240)}` : ''}`,
        enviadaEn: null,
      };
    }

    const data = (await response.json().catch(() => null)) as { id?: string } | null;

    return {
      estado: 'enviado',
      detalleError: null,
      enviadaEn: new Date().toISOString(),
      providerId: data?.id,
    };
  } catch (err) {
    const mensaje =
      err instanceof Error ? err.message : 'Error de red desconocido al enviar correo.';

    return {
      estado: 'fallido',
      detalleError: mensaje.slice(0, 300),
      enviadaEn: null,
    };
  }
}
