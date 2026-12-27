export interface DatosCorreoConfirmacion {
  nombreCliente: string;
  fechaLegible: string;
  horaInicio: string;
  horaFin: string;
  urlGestion: string;
  nombreNegocio?: string;
}

function escaparHtml(valor: string): string {
  return valor
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizarUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return escaparHtml(parsed.toString());
    }
  } catch {
    // Fallback seguro si se pasa una ruta relativa en desarrollo o mock
    if (url.startsWith('/')) {
      return escaparHtml(url);
    }
  }
  return '#';
}

/**
 * Genera el asunto, HTML limpio (tablas + estilos inline compatibles con Gmail/Outlook)
 * y versión de texto plano para el correo de confirmación de cita (Resend / Brevo).
 */
export function renderCorreoConfirmacion(datos: DatosCorreoConfirmacion): {
  subject: string;
  html: string;
  text: string;
} {
  const negocio = datos.nombreNegocio?.trim() || 'Centro Ser';
  const nombre = escaparHtml(datos.nombreCliente);
  const fecha = escaparHtml(datos.fechaLegible);
  const horaInicio = escaparHtml(datos.horaInicio);
  const horaFin = escaparHtml(datos.horaFin);
  const negocioHtml = escaparHtml(negocio);
  const urlGestionHtml = sanitizarUrl(datos.urlGestion);

  const subject = `Tu cita está confirmada — ${datos.fechaLegible} a las ${datos.horaInicio}`;

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escaparHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAFAFA;font-family:Inter,Arial,Helvetica,sans-serif;color:#121316;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAFAFA;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
            <!-- Encabezado -->
            <tr>
              <td style="background-color:#121316;padding:24px 32px;border-bottom:3px solid #00D2D3;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="font-size:18px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                      ${negocioHtml}
                    </td>
                    <td align="right" style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#00D2D3;">
                      Cita confirmada
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Cuerpo -->
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 8px 0;font-size:14px;font-weight:600;color:#0891B2;">
                  Hola, ${nombre}
                </p>
                <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.25;font-weight:800;letter-spacing:-0.02em;color:#121316;">
                  Tu hora ha sido reservada con éxito
                </h1>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#475569;">
                  Aquí tienes el resumen de tu cita. Guarda este correo si necesitas
                  revisarla, reagendarla o cancelarla más adelante.
                </p>

                <!-- Resumen de la cita -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAFAFA;border:1px solid #E2E8F0;border-radius:12px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #E2E8F0;">
                      <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#64748B;">Fecha</span>
                      <span style="display:block;margin-top:4px;font-size:15px;font-weight:700;color:#121316;">${fecha}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #E2E8F0;">
                      <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#64748B;">Horario</span>
                      <span style="display:block;margin-top:4px;font-size:15px;font-weight:700;color:#121316;">${horaInicio} – ${horaFin} hrs (hora de Chile)</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;">
                      <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#64748B;">Estado</span>
                      <span style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:9999px;background-color:#ECFDF5;border:1px solid #A7F3D0;font-size:12px;font-weight:700;color:#065F46;">Confirmada</span>
                    </td>
                  </tr>
                </table>

                <!-- Botón de autogestión -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
                  <tr>
                    <td align="center" style="border-radius:10px;background-color:#121316;">
                      <a href="${urlGestionHtml}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:14px;font-weight:700;color:#00D2D3;text-decoration:none;border-radius:10px;">
                        Gestionar mi cita
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin:0;font-size:12px;line-height:1.6;color:#64748B;">
                  Si el botón no funciona, copia y pega este enlace en tu navegador:<br />
                  <a href="${urlGestionHtml}" style="color:#0891B2;word-break:break-all;">${urlGestionHtml}</a>
                </p>
              </td>
            </tr>

            <!-- Pie -->
            <tr>
              <td style="background-color:#FAFAFA;padding:18px 32px;border-top:1px solid #E2E8F0;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
                  Este es un aviso automático de ${negocioHtml}. Si no realizaste esta reserva,
                  puedes cancelarla desde el enlace anterior.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Hola, ${datos.nombreCliente}`,
    '',
    `Tu cita en ${negocio} está confirmada.`,
    `Fecha: ${datos.fechaLegible}`,
    `Horario: ${datos.horaInicio} - ${datos.horaFin} hrs (hora de Chile)`,
    '',
    `Para revisar, reagendar o cancelar tu cita ingresa aquí:`,
    datos.urlGestion,
  ].join('\n');

  return { subject, html, text };
}
