// Validaciones compartidas de datos de reserva (nombre, teléfono internacional, correo).

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_SOLO_8_DIGITOS_CL = /^\d{8}$/;
const REGEX_E164 = /^\+[1-9]\d{7,14}$/;

export function validarNombreCliente(nombre: string): string | null {
  const limpio = nombre.trim();
  if (!limpio) return 'Escribe tu nombre.';
  if (limpio.length < 2) return 'El nombre es muy corto.';
  if (limpio.length > 100) return 'El nombre es demasiado largo.';
  return null;
}

/**
 * Normaliza un teléfono al formato internacional E.164 (ej. +56912345678).
 * Acepta tanto los 8 dígitos móviles chilenos enviados desde M02 ("12345678")
 * como teléfonos internacionales completos ("+56 9 1234 5678", "+5491123456789").
 */
export function normalizarTelefonoInternacional(telefono: string): string | null {
  const compacto = telefono.trim().replace(/[\s()-]/g, '');
  if (!compacto) return null;

  if (REGEX_SOLO_8_DIGITOS_CL.test(compacto)) {
    return `+569${compacto}`;
  }

  if (REGEX_E164.test(compacto)) {
    return compacto;
  }

  return null;
}

export function validarTelefonoCliente(telefono: string): string | null {
  const compacto = telefono.trim().replace(/[\s()-]/g, '');
  if (!compacto) return 'Escribe tu número de celular.';
  if (!normalizarTelefonoInternacional(compacto)) {
    return 'Ingresa un teléfono internacional válido (ej. +56 9 1234 5678 u 8 dígitos).';
  }
  return null;
}

export function validarCorreoCliente(correo: string): string | null {
  const limpio = correo.trim();
  if (!limpio) return 'Escribe tu correo.';
  if (!REGEX_CORREO.test(limpio)) return 'Revisa el formato del correo.';
  return null;
}
