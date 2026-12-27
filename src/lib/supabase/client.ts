import { createBrowserClient } from '@supabase/ssr';
<<<<<<< HEAD
import type { SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

/**
 * Crea o reutiliza el cliente público de Supabase para el navegador (con cookies SSR).
 * Reutilizar la misma instancia mantiene sincronizada la sesión con middleware y servidor.
 */
export function createBrowserSupabaseClient(): SupabaseClient {
  if (typeof window !== 'undefined' && browserClient) {
    return browserClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en las variables de entorno.'
    );
  }

  const client = createBrowserClient(supabaseUrl, supabaseAnonKey);
  if (typeof window !== 'undefined') {
    browserClient = client;
  }

  return client;
=======

export function createBrowserSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion
}
