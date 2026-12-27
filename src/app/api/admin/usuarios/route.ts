import { NextRequest, NextResponse } from 'next/server';
import { verificarAdminAuth } from '@/lib/supabase/auth-admin';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

export type RolEquipo = 'administrador' | 'recepcionista' | 'profesional';

const ROLES_VALIDOS: RolEquipo[] = ['administrador', 'recepcionista', 'profesional'];
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizarRol(valor: unknown): RolEquipo {
  if (typeof valor === 'string' && ROLES_VALIDOS.includes(valor as RolEquipo)) {
    return valor as RolEquipo;
  }
  return 'administrador';
}

export async function GET() {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  try {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase.auth.admin.listUsers({ perPage: 100 });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const usuarios = data.users.map((u) => ({
      id: u.id,
      email: u.email ?? '',
      nombre:
        (u.user_metadata?.nombre as string | undefined)?.trim() ||
        u.email?.split('@')[0] ||
        'Usuario',
      rol: normalizarRol(u.user_metadata?.rol ?? u.app_metadata?.rol),
      creadoEn: u.created_at,
      ultimoAcceso: u.last_sign_in_at ?? null,
    }));

    return NextResponse.json({ usuarios });
  } catch (err) {
    console.error('[GET /api/admin/usuarios]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error: authError } = await verificarAdminAuth();
  if (authError) return authError;

  let body: {
    nombre?: string;
    email?: string;
    password?: string;
    rol?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'datos inválidos' }, { status: 400 });
  }

  const nombre = body.nombre?.trim() ?? '';
  const email = body.email?.trim().toLowerCase() ?? '';
  const password = body.password ?? '';
  const rol = normalizarRol(body.rol);

  if (!nombre || nombre.length < 2) {
    return NextResponse.json({ error: 'Ingresa un nombre válido.' }, { status: 400 });
  }
  if (!REGEX_CORREO.test(email)) {
    return NextResponse.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: 'La contraseña debe tener al menos 6 caracteres.' },
      { status: 400 },
    );
  }

  try {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nombre, rol },
      app_metadata: { rol },
    });

    if (error || !data.user) {
      const msg = error?.message ?? 'No se pudo registrar el usuario.';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    return NextResponse.json(
      {
        usuario: {
          id: data.user.id,
          email: data.user.email ?? email,
          nombre,
          rol,
          creadoEn: data.user.created_at,
          ultimoAcceso: null,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('[POST /api/admin/usuarios]', err);
    return NextResponse.json({ error: 'error interno' }, { status: 500 });
  }
}
