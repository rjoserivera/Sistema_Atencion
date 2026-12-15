'use client';

import { useEffect, useRef, useState } from 'react';
import type { BloqueHorario } from './datos-mock';

interface EstadoDisponibilidad {
  bloques: BloqueHorario[];
  cargando: boolean;
  /** 'bloqueado' si es feriado/sin horario, 'red' si falló la red */
  error: 'bloqueado' | 'red' | null;
}

const VACIO: EstadoDisponibilidad = { bloques: [], cargando: false, error: null };

/**
 * Llama a GET /api/disponibilidad?fecha=AAAA-MM-DD y devuelve los bloques
 * del día con su estado (disponible u ocupado).
 * Se actualiza cada vez que cambia `fecha`; con null devuelve estado vacío.
 */
export function useDisponibilidad(fecha: string | null): EstadoDisponibilidad {
  const [estado, setEstado] = useState<EstadoDisponibilidad>(VACIO);
  // Cancelar la petición anterior si la fecha cambia antes de que responda.
  const controlRef = useRef<AbortController | null>(null);

  useEffect(() => {
    controlRef.current?.abort();

    if (!fecha) {
      // Programar el reset sin setState sincrónico en el cuerpo del efecto.
      const id = setTimeout(() => setEstado(VACIO), 0);
      return () => clearTimeout(id);
    }

    const control = new AbortController();
    controlRef.current = control;
    setTimeout(() => setEstado({ bloques: [], cargando: true, error: null }), 0);

    fetch(`/api/disponibilidad?fecha=${fecha}`, { signal: control.signal })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          // 404 = sin horario (fin de semana sin config), 409 = bloqueado (feriado)
          setEstado({ bloques: [], cargando: false, error: 'bloqueado' });
          return;
        }
        // La API devuelve 'libre' | 'ocupado'; GrillaHoras usa 'disponible' | 'ocupado'.
        const bloques: BloqueHorario[] = (json.bloques as { hora: string; estado: string }[]).map(
          (b) => ({ hora: b.hora, estado: b.estado === 'libre' ? 'disponible' : 'ocupado' }),
        );
        setEstado({ bloques, cargando: false, error: null });
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setEstado({ bloques: [], cargando: false, error: 'red' });
      });

    return () => control.abort();
  }, [fecha]);

  return estado;
}
