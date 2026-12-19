"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  CREDENCIALES_DEMO,
  guardarSesionAdmin,
} from "./sesion-mock";

type Tema = "claro" | "oscuro";
const EVENTO_TEMA = "sistema-atencion-tema-cambio";

function suscribirTema(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENTO_TEMA, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENTO_TEMA, onChange);
  };
}

function obtenerTemaActual(): Tema {
  if (typeof window === "undefined") return "claro";
  try {
    const guardado = window.localStorage.getItem("tema");
    if (guardado === "oscuro" || guardado === "claro") {
      return guardado;
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "oscuro"
    : "claro";
}

interface ErroresFormulario {
  correo?: string;
  clave?: string;
}

const campoBase =
  "mt-1.5 w-full rounded-lg border bg-white px-3 py-3 text-base outline-none transition focus:ring-2 disabled:opacity-60 dark:bg-[#0E1519]";

const campoNormal = `${campoBase} border-[#C3CCD5] focus:border-[#0F4C55] focus:ring-[#0F4C55]/25 dark:border-[#34454F] dark:focus:border-[#6CC0CC] dark:focus:ring-[#6CC0CC]/30`;

const campoError = `${campoBase} border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/20 dark:border-[#F97066] dark:focus:border-[#F97066] dark:focus:ring-[#F97066]/25`;

const enlace =
  "text-sm font-medium text-[#0F4C55] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C55] dark:text-[#6CC0CC] dark:focus-visible:outline-[#6CC0CC]";

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function aplicarTema(tema: Tema) {
  document.documentElement.classList.toggle("dark", tema === "oscuro");
}

function IconoSol() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function IconoLuna() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function validarCampos(correo: string, clave: string): ErroresFormulario {
  const errores: ErroresFormulario = {};
  const correoLimpio = correo.trim();

  if (!correoLimpio) {
    errores.correo = "Ingresa tu correo electrónico.";
  } else if (!REGEX_CORREO.test(correoLimpio)) {
    errores.correo = "Ingresa un correo electrónico válido (ej. nombre@negocio.cl).";
  }

  if (!clave) {
    errores.clave = "Ingresa tu contraseña.";
  } else if (clave.length < 6) {
    errores.clave = "La contraseña debe tener al menos 6 caracteres.";
  }

  return errores;
}

/**
 * Simulación local de autenticación (mock, sin Supabase Auth).
 * Se reemplazará en el Nivel 5 por Supabase Auth real.
 */
async function simularInicioSesion(
  correo: string,
  clave: string
): Promise<{ ok: boolean; mensaje?: string }> {
  await new Promise((r) => setTimeout(r, 600));

  const coincide =
    correo.trim().toLowerCase() === CREDENCIALES_DEMO.correo &&
    clave === CREDENCIALES_DEMO.clave;

  if (!coincide) {
    return {
      ok: false,
      mensaje: "Correo o contraseña incorrectos.",
    };
  }

  return { ok: true };
}

export function LoginAdminForm() {
  const router = useRouter();
  const correoRef = useRef<HTMLInputElement>(null);
  const claveRef = useRef<HTMLInputElement>(null);

  const tema = useSyncExternalStore(
    suscribirTema,
    obtenerTemaActual,
    () => "claro" as Tema
  );
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [mayus, setMayus] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [erroresCampos, setErroresCampos] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [avisoRecuperacion, setAvisoRecuperacion] = useState(false);

  useEffect(() => {
    document.title = "Iniciar sesión · Sistema de Citas";
  }, []);

  useEffect(() => {
    aplicarTema(tema);
  }, [tema]);

  function cambiarTema() {
    const nuevo: Tema = tema === "oscuro" ? "claro" : "oscuro";
    try {
      window.localStorage.setItem("tema", nuevo);
      window.dispatchEvent(new Event(EVENTO_TEMA));
    } catch {
      // Ignorar errores de almacenamiento
    }
    aplicarTema(nuevo);
  }

  function detectarMayus(e: KeyboardEvent<HTMLInputElement>) {
    setMayus(e.getModifierState("CapsLock"));
  }

  function rellenarDemo() {
    setCorreo(CREDENCIALES_DEMO.correo);
    setClave(CREDENCIALES_DEMO.clave);
    setErroresCampos({});
    setErrorGeneral("");
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cargando) return;

    setErrorGeneral("");
    const validacion = validarCampos(correo, clave);
    setErroresCampos(validacion);

    if (validacion.correo) {
      correoRef.current?.focus();
      return;
    }
    if (validacion.clave) {
      claveRef.current?.focus();
      return;
    }

    setCargando(true);

    const resultado = await simularInicioSesion(correo, clave);

    if (resultado.ok) {
      guardarSesionAdmin(correo.trim().toLowerCase());
      router.replace("/admin/panel");
      return;
    }

    setErrorGeneral(resultado.mensaje ?? "Correo o contraseña incorrectos.");
    setClave("");
    setCargando(false);
    claveRef.current?.focus();
  }

  return (
    <main className="grid min-h-dvh bg-[#F3F5F7] text-[#14202B] lg:grid-cols-[2fr_3fr] dark:bg-[#0E1519] dark:text-[#E6EDF1]">
      {/* Panel lateral: solo en pantallas grandes */}
      <aside className="hidden flex-col justify-between bg-[#0F4C55] p-12 text-white lg:flex dark:bg-[#0A2F35]">
        <p className="text-lg font-semibold">Sistema de Agendamiento de Citas</p>
        <div className="max-w-sm">
          <h2 className="text-3xl font-semibold leading-tight">
            Toda la agenda del negocio en un solo lugar.
          </h2>
          <p className="mt-4 text-[#C9E1E4]">
            Revisa, cancela y reagenda citas desde el panel de administración.
          </p>
        </div>
        <p className="text-sm text-[#9FC3C8]">Acceso restringido</p>
      </aside>

      {/* Formulario */}
      <section className="flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-sm">
          {/* Selector de tema */}
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={cambiarTema}
              aria-label={
                tema === "oscuro" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
              }
              className="inline-flex items-center gap-2 rounded-md border border-[#C3CCD5] px-3 py-2 text-sm font-medium text-[#14202B] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C55] dark:border-[#34454F] dark:text-[#E6EDF1] dark:hover:bg-[#162027] dark:focus-visible:outline-[#6CC0CC]"
            >
              {tema === "oscuro" ? <IconoSol /> : <IconoLuna />}
              <span>{tema === "oscuro" ? "Modo claro" : "Modo oscuro"}</span>
            </button>
          </div>

          {/* Nombre del sistema: solo en celular y tablet */}
          <p className="mb-6 text-center text-base font-semibold text-[#0F4C55] lg:hidden dark:text-[#6CC0CC]">
            Sistema de Agendamiento de Citas
          </p>

          <Link href="/" className={`mb-3 inline-block py-2 ${enlace}`}>
            ‹ Volver al inicio
          </Link>

          <form
            onSubmit={enviar}
            noValidate
            className="w-full rounded-xl border border-[#D5DCE3] bg-white p-5 shadow-sm sm:p-8 dark:border-[#2A3944] dark:bg-[#162027]"
          >
            <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
            <p className="mt-1 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
              Acceso solo para administradores.
            </p>

            {/* Credenciales ficticias de prueba */}
            <div className="mt-4 rounded-lg border border-[#C9E1E4] bg-[#F2F8F9] p-3 text-xs text-[#14202B] dark:border-[#244B52] dark:bg-[#10262A] dark:text-[#D5E6E9]">
              <p className="font-semibold text-[#0F4C55] dark:text-[#6CC0CC]">
                Modo simulación (sin backend)
              </p>
              <p className="mt-1">
                Correo: <code className="font-mono">{CREDENCIALES_DEMO.correo}</code>
                <br />
                Contraseña: <code className="font-mono">{CREDENCIALES_DEMO.clave}</code>
              </p>
              <button
                type="button"
                onClick={rellenarDemo}
                className="mt-2 font-medium text-[#0F4C55] underline hover:no-underline dark:text-[#6CC0CC]"
              >
                Autocompletar credenciales demo
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  Correo electrónico
                </label>
                <input
                  id="email"
                  name="email"
                  ref={correoRef}
                  type="email"
                  inputMode="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="nombre@negocio.cl"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (erroresCampos.correo) {
                      setErroresCampos((prev) => ({ ...prev, correo: undefined }));
                    }
                  }}
                  disabled={cargando}
                  aria-invalid={Boolean(erroresCampos.correo)}
                  aria-describedby={erroresCampos.correo ? "error-correo" : undefined}
                  className={erroresCampos.correo ? campoError : campoNormal}
                />
                {erroresCampos.correo && (
                  <p
                    id="error-correo"
                    className="mt-1 text-xs text-[#B42318] dark:text-[#F97066]"
                  >
                    {erroresCampos.correo}
                  </p>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                  <label htmlFor="password" className="block text-sm font-medium">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => setAvisoRecuperacion((v) => !v)}
                    className={`py-1 ${enlace}`}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {avisoRecuperacion && (
                  <p className="mt-1 rounded-md bg-[#F3F5F7] px-2.5 py-2 text-xs text-[#5B6B79] dark:bg-[#0E1519] dark:text-[#9AACB8]">
                    Recuperación simulada: usa <code className="font-mono">{CREDENCIALES_DEMO.correo}</code> y{" "}
                    <code className="font-mono">{CREDENCIALES_DEMO.clave}</code> en esta etapa.
                  </p>
                )}

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    ref={claveRef}
                    type={verClave ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={clave}
                    onChange={(e) => {
                      setClave(e.target.value);
                      if (erroresCampos.clave) {
                        setErroresCampos((prev) => ({ ...prev, clave: undefined }));
                      }
                    }}
                    onKeyDown={detectarMayus}
                    onKeyUp={detectarMayus}
                    onBlur={() => setMayus(false)}
                    disabled={cargando}
                    aria-invalid={Boolean(erroresCampos.clave)}
                    aria-describedby={
                      erroresCampos.clave ? "error-clave aviso-mayus" : "aviso-mayus"
                    }
                    className={`${erroresCampos.clave ? campoError : campoNormal} pr-24`}
                  />
                  <button
                    type="button"
                    onClick={() => setVerClave((v) => !v)}
                    aria-pressed={verClave}
                    className="absolute inset-y-0 right-1 my-1.5 rounded-md px-3 text-sm font-medium text-[#0F4C55] hover:bg-[#EAF1F2] focus-visible:outline-2 focus-visible:outline-[#0F4C55] dark:text-[#6CC0CC] dark:hover:bg-[#1F2F38] dark:focus-visible:outline-[#6CC0CC]"
                  >
                    {verClave ? "Ocultar" : "Mostrar"}
                  </button>
                </div>

                {erroresCampos.clave && (
                  <p
                    id="error-clave"
                    className="mt-1 text-xs text-[#B42318] dark:text-[#F97066]"
                  >
                    {erroresCampos.clave}
                  </p>
                )}

                <p
                  id="aviso-mayus"
                  aria-live="polite"
                  className="mt-1.5 min-h-5 text-sm text-[#8A5A00] dark:text-[#F5C26B]"
                >
                  {mayus ? "Bloq Mayús está activado." : ""}
                </p>
              </div>
            </div>

            {errorGeneral && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-[#F4C7C3] bg-[#FEF3F2] px-3 py-2 text-sm text-[#B42318] dark:border-[#7A271A] dark:bg-[#2C1615] dark:text-[#F97066]"
              >
                {errorGeneral}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="mt-4 w-full rounded-lg bg-[#0F4C55] px-4 py-3 text-base font-semibold text-white transition hover:bg-[#0B3B42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C55] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#1F7A87] dark:hover:bg-[#2A8896] dark:focus-visible:outline-[#6CC0CC]"
            >
              {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
