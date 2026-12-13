import { createClient } from '@supabase/supabase-js';

/**
 * Crea un cliente administrativo de Supabase con permisos completos (solo servidor).
 * Nunca debe importarse desde componentes cliente.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== 'undefined') {
    throw new Error(
      'createAdminSupabaseClient solo puede ejecutarse en el servidor.'
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno.'
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
