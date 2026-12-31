import type { EstadoNotificacion } from '@/types';

const TWILIO_API_BASE = 'https://api.twilio.com/2010-04-01/Accounts';

export interface ResultadoEnvioWhatsApp {
  estado: EstadoNotificacion;
  detalleError: string | null;
  enviadaEn: string | null;
  providerId?: string;
}

export interface ParamsEnviarWhatsAppConfirmacion {
  telefono: string;
  nombreCliente: string;
  fechaLegible: string;
  horaInicio: string;
  horaFin: string;
  urlGestion: string;
  nombreNegocio?: string;
}

function construirMensaje(params: ParamsEnviarWhatsAppConfirmacion): string {
  const negocio = params.nombreNegocio ?? 'Centro Ser';
  return (
    `✅ *${negocio}* — Cita confirmada\n\n` +
    `Hola ${params.nombreCliente}, tu hora quedó reservada.\n\n` +
    `📅 *Fecha:* ${params.fechaLegible}\n` +
    `🕐 *Hora:* ${params.horaInicio} – ${params.horaFin}\n\n` +
    `Puedes cancelar o reagendar hasta 2 horas antes en:\n${params.urlGestion}`
  );
}

/**
 * Envía confirmación de cita por WhatsApp usando la API REST de Twilio (sin dependencias extra).
 * Nunca lanza excepción para cumplir RNF08 (un fallo de WhatsApp no debe romper la reserva).
 */
export async function enviarWhatsAppConfirmacion(
  params: ParamsEnviarWhatsAppConfirmacion,
): Promise<ResultadoEnvioWhatsApp> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = process.env.TWILIO_WHATSAPP_FROM?.trim();

  if (!accountSid || !authToken || !from) {
    return {
      estado: 'pendiente',
      detalleError:
        'Twilio no está configurado (faltan TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN o TWILIO_WHATSAPP_FROM).',
      enviadaEn: null,
    };
  }

  const to = params.telefono.startsWith('whatsapp:')
    ? params.telefono
    : `whatsapp:${params.telefono}`;

  const body = construirMensaje(params);
  const url = `${TWILIO_API_BASE}/${accountSid}/Messages.json`;

  const formData = new URLSearchParams();
  formData.set('From', from);
  formData.set('To', to);
  formData.set('Body', body);

  const credenciales = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credenciales}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const cuerpo = await response.text().catch(() => '');
      return {
        estado: 'fallido',
        detalleError: `Twilio respondió HTTP ${response.status}${cuerpo ? `: ${cuerpo.slice(0, 240)}` : ''}`,
        enviadaEn: null,
      };
    }

    const data = (await response.json().catch(() => null)) as { sid?: string } | null;

    return {
      estado: 'enviado',
      detalleError: null,
      enviadaEn: new Date().toISOString(),
      providerId: data?.sid,
    };
  } catch (err) {
    const mensaje =
      err instanceof Error ? err.message : 'Error de red desconocido al enviar WhatsApp.';

    return {
      estado: 'fallido',
      detalleError: mensaje.slice(0, 300),
      enviadaEn: null,
    };
  }
}
