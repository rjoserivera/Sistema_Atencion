'use client';

import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import type { SeleccionFechaHora } from './SelectorFechaHora';
import { DURACION_CITA_MINUTOS } from './datos-mock';
import { aHora, aMinutos, fechaCorta } from './fechas';
import {
  normalizarTelefonoInternacional,
  validarCorreoCliente,
  validarNombreCliente,
} from '@/lib/validaciones';

export interface DatosCliente {
  nombre: string;
  /** Solo los 8 dígitos que van después de +56 9 */
  telefono: string;
  correo: string;
  aceptaAvisos: boolean;
}

export const DATOS_VACIOS: DatosCliente = {
  nombre: '',
  telefono: '',
  correo: '',
  aceptaAvisos: false,
};

type Errores = Partial<Record<'nombre' | 'telefono' | 'correo', string>>;

/** "12345678" → "+56912345678", el formato que usa Twilio para WhatsApp. */
export function telefonoCompleto(telefono: string): string {
  return `+569${telefono}`;
}

/** "12345678" → "1234 5678" */
function formatearTelefono(digitos: string): string {
  return digitos.length > 4 ? `${digitos.slice(0, 4)} ${digitos.slice(4)}` : digitos;
}

function validar(datos: DatosCliente): Errores {
  const errores: Errores = {};
  const errNombre = validarNombreCliente(datos.nombre);
  if (errNombre) errores.nombre = errNombre;

  if (datos.telefono.length === 0) errores.telefono = 'Escribe tu número de celular.';
  else if (datos.telefono.length !== 8 || !normalizarTelefonoInternacional(datos.telefono)) {
    errores.telefono = 'Deben ser 8 dígitos después de +56 9.';
  }

  const errCorreo = validarCorreoCliente(datos.correo);
  if (errCorreo) errores.correo = errCorreo;

  return errores;
}

/** Ordenados de más a menos usados en Chile: ese es el orden de la lista. */
const DOMINIOS_COMUNES = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'yahoo.com',
  'live.cl',
  'hotmail.cl',
  'outlook.cl',
  'live.com',
  'yahoo.es',
];

const MAXIMO_OPCIONES = 6;

/**
 * Dominios para completar lo que va después de la @: "camila@ho" → ["hotmail.com",
 * "hotmail.cl"]. Vacío si aún no hay @, si ya está escrito un dominio completo de
 * la lista o si lo escrito no calza con ninguno (correo de empresa, por ejemplo).
 */
export function opcionesDominio(correo: string): string[] {
  const partes = correo.split('@');
  if (partes.length !== 2 || !partes[0] || /\s/.test(correo)) return [];
  const escrito = partes[1].toLowerCase();
  return DOMINIOS_COMUNES.filter((d) => d.startsWith(escrito) && d !== escrito).slice(0, MAXIMO_OPCIONES);
}

/**
 * Cantidad mínima de cambios para pasar de un texto a otro: agregar, borrar o
 * cambiar una letra, o intercambiar dos letras seguidas ("gmial" → "gmail" = 1).
 */
function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** "camila@gmial.com" → "camila@gmail.com". null si no parece un error de tipeo. */
export function sugerirCorreo(correo: string): string | null {
  const [usuario, dominio] = correo.trim().toLowerCase().split('@');
  if (!usuario || !dominio || DOMINIOS_COMUNES.includes(dominio)) return null;
  const parecido = DOMINIOS_COMUNES.map((d) => ({ d, n: distancia(dominio, d) }))
    .filter(({ n }) => n > 0 && n <= 2)
    .sort((x, y) => x.n - y.n)[0];
  return parecido ? `${usuario}@${parecido.d}` : null;
}

type CampoValidado = 'nombre' | 'telefono' | 'correo';

export interface ResultadoCita {
  id: string;
  token_gestion: string;
  inicio: string;
  fin: string;
}

interface FormularioDatosProps {
  seleccion: SeleccionFechaHora;
  datos: DatosCliente;
  onCambiarDatos: (datos: DatosCliente) => void;
  onCambiarSeleccion: () => void;
  onConfirmar: (datos: DatosCliente, cita: ResultadoCita) => void;
  /** Se llama si la API indica que el bloque ya fue reservado mientras tanto. */
  onHoraOcupada: () => void;
}

/** M02 · Tus datos */
export function FormularioDatos({
  seleccion,
  datos,
  onCambiarDatos,
  onCambiarSeleccion,
  onConfirmar,
  onHoraOcupada,
}: FormularioDatosProps) {
  const [intentoEnviar, setIntentoEnviar] = useState(false);
  const [tocados, setTocados] = useState<Partial<Record<CampoValidado, boolean>>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [listaAbierta, setListaAbierta] = useState(false);
  const [opcionActiva, setOpcionActiva] = useState(-1);

  // Cada error se muestra al salir del campo, o en todos al intentar confirmar.
  const todos = validar(datos);
  const errores: Errores = {};
  for (const campo of ['nombre', 'telefono', 'correo'] as const) {
    if (intentoEnviar || tocados[campo]) errores[campo] = todos[campo];
  }
  const opciones = opcionesDominio(datos.correo);
  const mostrarLista = listaAbierta && opciones.length > 0 && !enviando;
  const activa = mostrarLista && opcionActiva < opciones.length ? opcionActiva : -1;
  const usuarioCorreo = datos.correo.split('@')[0];
  // Mientras la lista está abierta, ella misma ofrece el dominio correcto.
  const sugerencia = !todos.correo && !mostrarLista ? sugerirCorreo(datos.correo) : null;
  const finCita = aHora(aMinutos(seleccion.hora) + DURACION_CITA_MINUTOS);

  function cambiar<K extends keyof DatosCliente>(campo: K, valor: DatosCliente[K]) {
    onCambiarDatos({ ...datos, [campo]: valor });
  }

  function marcarTocado(campo: CampoValidado) {
    setTocados((t) => (t[campo] ? t : { ...t, [campo]: true }));
  }

  function elegirDominio(dominio: string) {
    cambiar('correo', `${usuarioCorreo}@${dominio}`);
    setListaAbierta(false);
    setOpcionActiva(-1);
  }

  // Teclado de la lista (patrón combobox de WAI-ARIA): flechas para moverse,
  // Enter para elegir y Esc para cerrar. Sin opción activa, Enter envía el formulario.
  function teclaEnCorreo(evento: KeyboardEvent<HTMLInputElement>) {
    if (opciones.length === 0 || enviando) return;
    const n = opciones.length;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      setListaAbierta(true);
      const paso = evento.key === 'ArrowDown' ? 1 : -1;
      setOpcionActiva(activa === -1 ? (paso === 1 ? 0 : n - 1) : (activa + paso + n) % n);
    } else if (evento.key === 'Enter' && activa >= 0) {
      evento.preventDefault();
      elegirDominio(opciones[activa]);
    } else if (evento.key === 'Escape' && mostrarLista) {
      evento.preventDefault();
      setListaAbierta(false);
      setOpcionActiva(-1);
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setIntentoEnviar(true);
    const erroresActuales = validar(datos);
    const primerError = (['nombre', 'telefono', 'correo'] as const).find((c) => erroresActuales[c]);
    if (primerError) {
      document.getElementById(`campo-${primerError}`)?.focus();
      return;
    }

    setEnviando(true);
    setErrorServidor(null);
    const limpios = { ...datos, nombre: datos.nombre.trim(), correo: datos.correo.trim().toLowerCase() };

    fetch('/api/citas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: limpios.nombre,
        telefono: limpios.telefono,
        correo: limpios.correo,
        fecha: seleccion.fecha,
        hora: seleccion.hora,
        aceptaAvisos: limpios.aceptaAvisos,
      }),
    })
      .then(async (res) => {
        if (res.status === 409) {
          // El bloque se ocupó mientras el usuario llenaba el formulario (CU02 A1).
          onHoraOcupada();
          return;
        }
        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          if (json.detalle) {
            setIntentoEnviar(true);
            const primerDetalle = Object.values(json.detalle as Record<string, string>)[0];
            setErrorServidor(primerDetalle || json.error || 'No se pudo confirmar la cita.');
          } else {
            setErrorServidor(json.error || 'No se pudo confirmar la cita. Intenta nuevamente.');
          }
          setEnviando(false);
          return;
        }
        const json = await res.json();
        onConfirmar(limpios, json.cita as ResultadoCita);
      })
      .catch(() => {
        setErrorServidor('Error de conexión al confirmar la cita. Intenta nuevamente.');
        setEnviando(false);
      });
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
        <p>
          Resumen:{' '}
          <strong>
            {fechaCorta(seleccion.fecha)} · {seleccion.hora} a {finCita}
          </strong>
        </p>
        <button
          type="button"
          onClick={onCambiarSeleccion}
          disabled={enviando}
          className="shrink-0 rounded-full px-2 py-1 font-semibold text-blue-700 underline underline-offset-2 hover:bg-blue-100 disabled:opacity-50 dark:text-blue-300 dark:hover:bg-blue-900/50"
        >
          Cambiar
        </button>
      </div>

      <h2 className="text-lg font-semibold">Tus datos</h2>

      <Campo id="campo-nombre" etiqueta="Nombre" error={errores.nombre}>
        <input
          id="campo-nombre"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={datos.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)}
          onBlur={() => marcarTocado('nombre')}
          aria-invalid={errores.nombre ? true : undefined}
          aria-describedby={errores.nombre ? 'error-nombre' : undefined}
          className={claseEntrada(errores.nombre)}
          placeholder="Ej: Camila Pérez"
          disabled={enviando}
        />
      </Campo>

      <Campo id="campo-telefono" etiqueta="Teléfono celular" error={errores.telefono}>
        <div
          className={`flex items-center overflow-hidden rounded-xl border bg-white focus-within:ring-2 focus-within:ring-blue-600 dark:bg-zinc-900 ${
            errores.telefono ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'
          }`}
        >
          <span className="shrink-0 border-r border-zinc-200 bg-zinc-50 px-3 py-3 text-base whitespace-nowrap text-zinc-600 select-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            +56 9
          </span>
          <input
            id="campo-telefono"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-local"
            value={formatearTelefono(datos.telefono)}
            onChange={(e) => cambiar('telefono', e.target.value.replace(/\D/g, '').slice(0, 8))}
            onBlur={() => marcarTocado('telefono')}
            aria-invalid={errores.telefono ? true : undefined}
            aria-describedby={errores.telefono ? 'error-telefono' : 'ayuda-telefono'}
            className="w-full min-w-0 bg-transparent px-3 py-3 text-base outline-none"
            placeholder="1234 5678"
            disabled={enviando}
          />
        </div>
        {!errores.telefono && (
          <p id="ayuda-telefono" className="text-xs text-zinc-500 dark:text-zinc-400">
            Lo usamos para enviarte los recordatorios por WhatsApp.
          </p>
        )}
      </Campo>

      <Campo id="campo-correo" etiqueta="Correo" error={errores.correo}>
        <div className="relative">
          <input
            id="campo-correo"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={150}
            value={datos.correo}
            onChange={(e) => {
              cambiar('correo', e.target.value);
              setListaAbierta(true);
              setOpcionActiva(-1);
            }}
            onKeyDown={teclaEnCorreo}
            onBlur={() => {
              setListaAbierta(false);
              setOpcionActiva(-1);
              marcarTocado('correo');
            }}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={mostrarLista}
            aria-controls="lista-dominios"
            aria-activedescendant={activa >= 0 ? `dominio-${activa}` : undefined}
            aria-invalid={errores.correo ? true : undefined}
            aria-describedby={errores.correo ? 'error-correo' : sugerencia ? 'sugerencia-correo' : undefined}
            className={claseEntrada(errores.correo)}
            placeholder="tu@correo.cl"
            disabled={enviando}
          />
          <ul
            id="lista-dominios"
            role="listbox"
            aria-label="Dominios de correo"
            hidden={!mostrarLista}
            className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
          >
            {mostrarLista &&
              opciones.map((dominio, i) => (
                <li
                  key={dominio}
                  id={`dominio-${i}`}
                  role="option"
                  aria-selected={i === activa}
                  // Evita que el campo pierda el foco (y cierre la lista) antes del clic.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => elegirDominio(dominio)}
                  className={`flex min-h-11 cursor-pointer items-center px-3 text-base break-all ${
                    i === activa
                      ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-100'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="text-zinc-500 dark:text-zinc-400">{usuarioCorreo}@</span>
                  <strong className="font-semibold">{dominio}</strong>
                </li>
              ))}
          </ul>
        </div>
        {sugerencia && (
          <p
            id="sugerencia-correo"
            role="status"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-amber-800 dark:text-amber-300"
          >
            ¿Quisiste decir <strong className="break-all">{sugerencia}</strong>?
            <button
              type="button"
              onClick={() => cambiar('correo', sugerencia)}
              disabled={enviando}
              className="rounded-full px-2 py-0.5 font-semibold text-blue-700 underline underline-offset-2 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-zinc-800"
            >
              Sí, corregir
            </button>
          </p>
        )}
      </Campo>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 p-3 text-sm dark:border-zinc-800">
        <input
          type="checkbox"
          checked={datos.aceptaAvisos}
          onChange={(e) => cambiar('aceptaAvisos', e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
          disabled={enviando}
        />
        <span>
          Acepto recibir avisos por WhatsApp y correo sobre mi cita.
          <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">
            Usamos tus datos solo para gestionar tu cita, según la Ley 21.719 de protección de datos personales.
          </span>
        </span>
      </label>

      {errorServidor && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
        >
          {errorServidor}
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="h-12 w-full rounded-full bg-blue-600 px-8 text-base font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70 sm:ml-auto sm:w-auto"
      >
        {enviando ? 'Confirmando…' : 'Confirmar cita'}
      </button>
    </form>
  );
}

function claseEntrada(error?: string) {
  return `w-full rounded-xl border bg-white px-3 py-3 text-base outline-none focus:ring-2 focus:ring-blue-600 dark:bg-zinc-900 ${
    error ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'
  }`;
}

function Campo({
  id,
  etiqueta,
  error,
  children,
}: {
  id: string;
  etiqueta: string;
  error?: string;
  children: ReactNode;
}) {
  const idError = id.replace('campo-', 'error-');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={idError} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
