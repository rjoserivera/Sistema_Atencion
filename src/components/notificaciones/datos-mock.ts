import type { DatosCorreoConfirmacion } from './CorreoConfirmacion';

/**
 * Datos ficticios para previsualizar o probar la plantilla de confirmación.
 */
export const DATOS_CORREO_MOCK: DatosCorreoConfirmacion = {
  nombreCliente: 'Ana Pérez',
  fechaLegible: 'Lunes 28 de diciembre de 2026',
  horaInicio: '10:30',
  horaFin: '11:00',
  urlGestion: 'http://localhost:3000/cita/00000000-0000-4000-8000-000000000123',
  nombreNegocio: 'Centro Ser',
};
