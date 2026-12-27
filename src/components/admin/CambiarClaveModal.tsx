'use client';

import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { Alert, Button, Card, Input } from '@/components/ui';

export interface CambiarClaveModalProps {
  onCerrar: () => void;
  onExito: (mensaje: string) => void;
}

export function CambiarClaveModal({ onCerrar, onExito }: CambiarClaveModalProps) {
  const [nuevaClave, setNuevaClave] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (nuevaClave.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (nuevaClave !== confirmarClave) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setGuardando(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: errUpdate } = await supabase.auth.updateUser({
        password: nuevaClave,
      });

      if (errUpdate) {
        setError(errUpdate.message || 'No se pudo actualizar la contraseña.');
        return;
      }

      onExito('Tu contraseña ha sido actualizada.');
      onCerrar();
    } catch {
      setError('Error al conectar con el servidor de autenticación.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-mi-clave"
    >
      <Card className="w-full max-w-sm shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="titulo-modal-mi-clave"
              className="text-lg font-bold text-[#121316] dark:text-zinc-50"
            >
              Cambiar mi contraseña
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              Actualiza la clave de tu cuenta actual.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          {error && <Alert variant="danger">{error}</Alert>}

          <Input
            label="Nueva contraseña"
            type="password"
            required
            minLength={6}
            value={nuevaClave}
            onChange={(e) => setNuevaClave(e.target.value)}
          />
          <Input
            label="Confirmar contraseña"
            type="password"
            required
            minLength={6}
            value={confirmarClave}
            onChange={(e) => setConfirmarClave(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onCerrar}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={guardando}>
              Guardar clave
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
