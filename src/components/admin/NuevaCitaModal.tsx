'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CalendarPlus, Loader2, X } from 'lucide-react';
import { Alert, Button, Card, Input } from '@/components/ui';
import { ahoraEnSantiago } from '@/lib/fechas';
import type { CitaPanelItem } from './mockData';

export interface NuevaCitaModalProps {
  prefill?: {
    nombre?: string;
    telefono?: string;
    correo?: string;
    aceptaAvisos?: boolean;
  } | null;
  onCerrar: () => void;
  onCreada: (cita: CitaPanelItem, mensaje: string) => void;
}

interface BloqueAPI {
  hora: string;
  estado: 'libre' | 'ocupado';
}

export function NuevaCitaModal({
  prefill,
  onCerrar,
  onCreada,
}: NuevaCitaModalProps) {
  const [nombre, setNombre] = useState(prefill?.nombre ?? '');
  const [telefono, setTelefono] = useState(prefill?.telefono ?? '+56 9 ');
  const [correo, setCorreo] = useState(prefill?.correo ?? '');
  const [aceptaAvisos, setAceptaAvisos] = useState(prefill?.aceptaAvisos ?? true);
  const [fecha, setFecha] = useState(() => ahoraEnSantiago().fecha);
  const [hora, setHora] = useState('');
  const [bloques, setBloques] = useState<BloqueAPI[]>([]);
  const [cargandoBloques, setCargandoBloques] = useState(false);
  const [motivoBloques, setMotivoBloques] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    const controller = new AbortController();

    async function cargarDisponibilidad() {
      setCargandoBloques(true);
      setMotivoBloques(null);
      setHora('');
      try {
        const res = await fetch(
          `/api/disponibilidad?fecha=${encodeURIComponent(fecha)}`,
          { signal: controller.signal },
        );
        const data = (await res.json()) as {
          bloques?: BloqueAPI[];
          error?: string;
          motivo?: string;
        };
        if (!activo) return;
        if (!res.ok) {
          setBloques([]);
          setMotivoBloques(
            data.motivo
              ? `Día bloqueado: ${data.motivo}`
              : data.error === 'sin horario'
                ? 'No hay atención configurada para ese día.'
                : 'No se pudieron cargar los horarios.',
          );
          return;
        }
        setBloques(data.bloques ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!activo) return;
        setBloques([]);
        setMotivoBloques('Error de conexión al consultar disponibilidad.');
      } finally {
        if (activo) setCargandoBloques(false);
      }
    }

    void cargarDisponibilidad();
    return () => {
      activo = false;
      controller.abort();
    };
  }, [fecha]);

  const bloquesLibres = bloques.filter((b) => b.estado === 'libre');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!hora) {
      setError('Selecciona un bloque horario disponible.');
      return;
    }
    setGuardando(true);
    try {
      const res = await fetch('/api/citas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          telefono,
          correo,
          fecha,
          hora,
          aceptaAvisos,
        }),
      });
      const data = (await res.json()) as {
        cita?: {
          id: string;
          inicio: string;
          fin: string;
          token_gestion: string;
        };
        cliente?: { id: string };
        error?: string;
        detalle?: Record<string, string>;
      };

      if (!res.ok || !data.cita) {
        const primerDetalle = data.detalle
          ? Object.values(data.detalle)[0]
          : undefined;
        setError(primerDetalle || data.error || 'No se pudo agendar la cita.');
        return;
      }

      const nuevaCita: CitaPanelItem = {
        id: data.cita.id,
        cliente_id: data.cliente?.id ?? '',
        inicio: data.cita.inicio,
        fin: data.cita.fin,
        estado: 'confirmada',
        token_gestion: data.cita.token_gestion,
        creada_en: new Date().toISOString(),
        cliente: {
          id: data.cliente?.id ?? '',
          nombre: nombre.trim(),
          telefono: telefono.trim(),
          correo: correo.trim().toLowerCase(),
          acepta_avisos: aceptaAvisos,
        },
        notificaciones: [],
      };

      onCreada(
        nuevaCita,
        `Nueva cita agendada para ${nombre.trim()} el ${fecha} a las ${hora}.`,
      );
      onCerrar();
    } catch {
      setError('Error de conexión al guardar la cita.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-nueva-cita"
    >
      <Card className="max-h-[92dvh] w-full max-w-lg overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#121316] text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]">
              <CalendarPlus className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="titulo-modal-nueva-cita"
                className="text-lg font-bold text-[#121316] dark:text-zinc-50"
              >
                {prefill?.nombre ? 'Agendar nueva hora' : 'Nueva cita'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {prefill?.nombre
                  ? `Datos precargados de ${prefill.nombre}`
                  : 'Registra una reserva directamente desde el panel.'}
              </p>
            </div>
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
            label="Nombre del cliente"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Camila Rojas"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Teléfono"
              required
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="+56 9 1234 5678"
            />
            <Input
              label="Correo electrónico"
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="cliente@correo.cl"
            />
          </div>

          <Input
            label="Fecha"
            type="date"
            required
            value={fecha}
            min={ahoraEnSantiago().fecha}
            onChange={(e) => setFecha(e.target.value)}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-zinc-200">
              Horario disponible
            </p>
            {cargandoBloques ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-4 text-xs text-slate-500 dark:border-white/[0.08] dark:text-zinc-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0891B2]" />
                Consultando horarios...
              </div>
            ) : motivoBloques ? (
              <Alert variant="warning">{motivoBloques}</Alert>
            ) : bloquesLibres.length === 0 ? (
              <Alert variant="warning">
                No quedan bloques disponibles para este día.
              </Alert>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {bloquesLibres.map((b) => {
                  const sel = hora === b.hora;
                  return (
                    <button
                      key={b.hora}
                      type="button"
                      onClick={() => setHora(b.hora)}
                      className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                        sel
                          ? 'border-[#121316] bg-[#121316] text-[#00D2D3] dark:border-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]'
                          : 'border-slate-200 bg-[#FAFAFA] text-slate-700 hover:border-[#0891B2] dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-200'
                      }`}
                    >
                      {b.hora}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={aceptaAvisos}
              onChange={(e) => setAceptaAvisos(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0891B2]"
            />
            Enviar recordatorios por WhatsApp (24 h y 2 h antes)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onCerrar}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={guardando}>
              Confirmar cita
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
