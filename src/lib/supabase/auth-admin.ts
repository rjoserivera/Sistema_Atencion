import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from './server';

/**
 * Verifica que la petición venga de un admin autenticado vía Supabase Auth.
 * Retorna { user } si está autenticado, o { error: NextResponse } si no.
 */
export async function verificarAdminAuth(): Promise<
  | { user: { id: string; email?: string }; error: null }
  | { user: null; error: NextResponse }
> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'no autorizado' }, { status: 401 }),
    };
  }

  return { user: { id: user.id, email: user.email }, error: null };
}
