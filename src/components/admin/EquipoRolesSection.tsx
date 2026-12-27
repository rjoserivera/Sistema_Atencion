'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Loader2, Shield, UserPlus, X } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, Input } from '@/components/ui';

export type RolEquipo = 'administrador' | 'recepcionista' | 'profesional';

export interface UsuarioEquipo {
  id: string;
  email: string;
  nombre: string;
  rol: RolEquipo;
  creadoEn: string;
  ultimoAcceso: string | null;
}

const ETIQUETA_ROL: Record<RolEquipo, { label: string; desc: string }> = {
  administrador: {
    label: 'Administrador',
    desc: 'Control total: citas, horarios, equipo y roles.',
  },
  recepcionista: {
    label: 'Recepcionista',
    desc: 'Agenda, confirma, reagenda, cancela y reenvía información.',
  },
  profesional: {
    label: 'Profesional',
    desc: 'Revisa su agenda y marca citas como atendidas.',
  },
};

function varianteRol(rol: RolEquipo): 'info' | 'success' | 'neutral' {
  if (rol === 'administrador') return 'info';
  if (rol === 'recepcionista') return 'success';
  return 'neutral';
}

export function EquipoRolesSection() {
  const [usuarios, setUsuarios] = useState<UsuarioEquipo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  // Modal registrar usuario
  const [modalCrear, setModalCrear] = useState(false);
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [correoNuevo, setCorreoNuevo] = useState('');
  const [claveNueva, setClaveNueva] = useState('');
  const [rolNuevo, setRolNuevo] = useState<RolEquipo>('recepcionista');
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);

  // Modal cambiar contraseña a usuario
  const [usuarioClave, setUsuarioClave] = useState<UsuarioEquipo | null>(null);
  const [nuevaClaveUsuario, setNuevaClaveUsuario] = useState('');
  const [guardandoClave, setGuardandoClave] = useState(false);

  useEffect(() => {
    let activo = true;
    fetch('/api/admin/usuarios')
      .then((res) =>
        res.json().then((data: { usuarios?: UsuarioEquipo[]; error?: string }) => ({
          ok: res.ok,
          data,
        })),
      )
      .then(({ ok, data }) => {
        if (!activo) return;
        if (!ok) {
          setError(data.error ?? 'No se pudo cargar la lista de usuarios.');
          return;
        }
        setUsuarios(data.usuarios ?? []);
      })
      .catch(() => {
        if (!activo) return;
        setError('Error de conexión al obtener los usuarios.');
      })
      .finally(() => {
        if (!activo) return;
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  async function handleRegistrarUsuario(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMensaje(null);
    setGuardandoNuevo(true);
    try {
      const res = await fetch('/api/admin/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombreNuevo,
          email: correoNuevo,
          password: claveNueva,
          rol: rolNuevo,
        }),
      });
      const data = (await res.json()) as { usuario?: UsuarioEquipo; error?: string };
      if (!res.ok || !data.usuario) {
        setError(data.error ?? 'No se pudo registrar el usuario.');
        return;
      }
      setUsuarios((prev) => [data.usuario!, ...prev]);
      setMensaje(`Usuario "${data.usuario.nombre}" registrado como ${ETIQUETA_ROL[data.usuario.rol].label}.`);
      setNombreNuevo('');
      setCorreoNuevo('');
      setClaveNueva('');
      setRolNuevo('recepcionista');
      setModalCrear(false);
    } catch {
      setError('Error al registrar el usuario.');
    } finally {
      setGuardandoNuevo(false);
    }
  }

  async function handleCambiarRol(usuario: UsuarioEquipo, nuevoRol: RolEquipo) {
    if (nuevoRol === usuario.rol) return;
    setError(null);
    setMensaje(null);
    try {
      const res = await fetch(`/api/admin/usuarios/${usuario.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rol: nuevoRol }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudo actualizar el rol.');
        return;
      }
      setUsuarios((prev) =>
        prev.map((u) => (u.id === usuario.id ? { ...u, rol: nuevoRol } : u)),
      );
      setMensaje(`Rol de ${usuario.nombre} actualizado a ${ETIQUETA_ROL[nuevoRol].label}.`);
    } catch {
      setError('Error al actualizar el rol.');
    }
  }

  async function handleCambiarClaveUsuario(e: FormEvent) {
    e.preventDefault();
    if (!usuarioClave) return;
    setError(null);
    setMensaje(null);
    setGuardandoClave(true);
    try {
      const res = await fetch(`/api/admin/usuarios/${usuarioClave.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: nuevaClaveUsuario }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudo actualizar la contraseña.');
        return;
      }
      setMensaje(`Contraseña de ${usuarioClave.nombre} actualizada correctamente.`);
      setNuevaClaveUsuario('');
      setUsuarioClave(null);
    } catch {
      setError('Error al actualizar la contraseña.');
    } finally {
      setGuardandoClave(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Descripción de roles */}
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(ETIQUETA_ROL) as RolEquipo[]).map((rol) => (
          <Card key={rol} className="p-5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant={varianteRol(rol)} dot>
                {ETIQUETA_ROL[rol].label}
              </Badge>
              <Shield className="h-4 w-4 text-slate-400 dark:text-zinc-500" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
              {ETIQUETA_ROL[rol].desc}
            </p>
          </Card>
        ))}
      </div>

      {error && (
        <Alert variant="danger" title="Error">
          {error}
        </Alert>
      )}
      {mensaje && (
        <Alert variant="success">
          {mensaje}
        </Alert>
      )}

      {/* Listado de usuarios */}
      <Card padded={false}>
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-white/[0.07]">
          <CardHeader
            title="Usuarios del equipo"
            description="Registra nuevos miembros, asigna su rol o restablece su contraseña."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<UserPlus className="h-4 w-4" />}
                onClick={() => setModalCrear(true)}
              >
                Registrar usuario
              </Button>
            }
          />
        </div>

        {cargando ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#0891B2] dark:text-[#00D2D3]" />
            Cargando usuarios...
          </div>
        ) : usuarios.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
            No hay usuarios registrados.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#FAFAFA] text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-zinc-400">
                  <th className="px-5 py-3.5">Usuario</th>
                  <th className="px-5 py-3.5">Rol asignado</th>
                  <th className="px-5 py-3.5">Último acceso</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {usuarios.map((u) => (
                  <tr
                    key={u.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#121316] dark:text-zinc-100">
                        {u.nombre}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {u.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        aria-label={`Rol de ${u.nombre}`}
                        value={u.rol}
                        onChange={(e) =>
                          void handleCambiarRol(u, e.target.value as RolEquipo)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#121316] outline-none focus:border-[#0891B2] focus:ring-2 focus:ring-[#00D2D3]/20 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-100"
                      >
                        <option value="administrador">Administrador</option>
                        <option value="recepcionista">Recepcionista</option>
                        <option value="profesional">Profesional</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500 dark:text-zinc-400">
                      {u.ultimoAcceso
                        ? new Date(u.ultimoAcceso).toLocaleString('es-CL', {
                            timeZone: 'America/Santiago',
                          })
                        : 'Sin acceso aún'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setUsuarioClave(u);
                          setNuevaClaveUsuario('');
                        }}
                      >
                        Cambiar clave
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal: Registrar usuario */}
      {modalCrear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-crear-usuario"
        >
          <Card className="w-full max-w-md shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="titulo-modal-crear-usuario"
                  className="text-lg font-bold text-[#121316] dark:text-zinc-50"
                >
                  Registrar nuevo usuario
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                  Crea la cuenta con su rol y contraseña inicial.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalCrear(false)}
                aria-label="Cerrar"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleRegistrarUsuario(e)} className="mt-5 space-y-4">
              <Input
                label="Nombre completo"
                required
                value={nombreNuevo}
                onChange={(e) => setNombreNuevo(e.target.value)}
                placeholder="Ej. María González"
              />
              <Input
                label="Correo electrónico"
                type="email"
                required
                value={correoNuevo}
                onChange={(e) => setCorreoNuevo(e.target.value)}
                placeholder="maria@negocio.cl"
              />
              <Input
                label="Contraseña inicial"
                type="password"
                required
                minLength={6}
                value={claveNueva}
                onChange={(e) => setClaveNueva(e.target.value)}
                hint="Mínimo 6 caracteres."
              />
              <div className="space-y-1.5">
                <label
                  htmlFor="rol-nuevo-usuario"
                  className="block text-sm font-medium text-slate-800 dark:text-zinc-200"
                >
                  Rol
                </label>
                <select
                  id="rol-nuevo-usuario"
                  value={rolNuevo}
                  onChange={(e) => setRolNuevo(e.target.value as RolEquipo)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-3.5 text-sm font-medium text-[#121316] outline-none focus:border-[#0891B2] focus:bg-white focus:ring-2 focus:ring-[#00D2D3]/25 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <option value="administrador">Administrador</option>
                  <option value="recepcionista">Recepcionista</option>
                  <option value="profesional">Profesional</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalCrear(false)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" loading={guardandoNuevo}>
                  Crear usuario
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Modal: Cambiar contraseña de usuario */}
      {usuarioClave && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-clave-usuario"
        >
          <Card className="w-full max-w-sm shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="titulo-modal-clave-usuario"
                  className="text-lg font-bold text-[#121316] dark:text-zinc-50"
                >
                  Cambiar contraseña
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                  {usuarioClave.nombre} ({usuarioClave.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUsuarioClave(null)}
                aria-label="Cerrar"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleCambiarClaveUsuario(e)} className="mt-5 space-y-4">
              <Input
                label="Nueva contraseña"
                type="password"
                required
                minLength={6}
                value={nuevaClaveUsuario}
                onChange={(e) => setNuevaClaveUsuario(e.target.value)}
                hint="Mínimo 6 caracteres. Entrégala al usuario por canal privado."
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setUsuarioClave(null)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" loading={guardandoClave}>
                  Guardar contraseña
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
