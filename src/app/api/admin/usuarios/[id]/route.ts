import { NextRequest, NextResponse } from 'next/server';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

type RolEquipo = 'administrador' | 'recepcionista' | 'profesional';
const ROLES_VALIDOS: RolEquipo[] = ['administrador', 'recepcionista', 'profesional'];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: 'ID de usuario requerido' }, { status: 400 });
  }

  let body: { rol?: string; password?: string; nombre?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const updatePayload: {
    password?: string;
    user_metadata?: Record<string, unknown>;
    app_metadata?: Record<string, unknown>;
  } = {};

  try {
    const supabase = createAdminSupabaseClient();

    if (body.password !== undefined) {
      if (body.password.length < 6) {
        return NextResponse.json(
          { error: 'La nueva contraseña debe tener al menos 6 caracteres.' },
          { status: 400 },
        );
      }
      updatePayload.password = body.password;
    }

    if (body.rol !== undefined || body.nombre !== undefined) {
      const { data: actual, error: errBuscar } = await supabase.auth.admin.getUserById(id);
      if (errBuscar || !actual.user) {
        return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
      }

      const rolValido =
        body.rol && ROLES_VALIDOS.includes(body.rol as RolEquipo)
          ? (body.rol as RolEquipo)
          : undefined;

      updatePayload.user_metadata = {
        ...(actual.user.user_metadata ?? {}),
        ...(body.nombre?.trim() ? { nombre: body.nombre.trim() } : {}),
        ...(rolValido ? { rol: rolValido } : {}),
      };

      if (rolValido) {
        updatePayload.app_metadata = {
          ...(actual.user.app_metadata ?? {}),
          rol: rolValido,
        };
      }
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json({ error: 'No hay cambios para aplicar.' }, { status: 400 });
    }

    const { data, error } = await supabase.auth.admin.updateUserById(id, updatePayload);
    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message ?? 'No se pudo actualizar el usuario.' },
        { status: 400 },
      );
    }

    return NextResponse.json({
      usuario: {
        id: data.user.id,
        email: data.user.email ?? '',
        nombre: (data.user.user_metadata?.nombre as string | undefined) ?? 'Usuario',
        rol: (data.user.user_metadata?.rol as RolEquipo | undefined) ?? 'administrador',
      },
    });
  } catch (err) {
    console.error('[PATCH /api/admin/usuarios/[id]]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
