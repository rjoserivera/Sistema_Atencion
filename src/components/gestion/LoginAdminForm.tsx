"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
<<<<<<< HEAD
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Radio,
  ShieldCheck,
} from "lucide-react";
import {
  iniciarSesionAdmin,
  solicitarRecuperacionClave,
  useSesionAdmin,
} from "./sesion-mock";
import { AdminLoginNavbar } from "./AdminLoginNavbar";
import { RelojMascota } from "./RelojMascota";
import "./login-den.css";
=======
import { CREDENCIALES_DEMO } from "./sesion-mock";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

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
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion

interface ErroresFormulario {
  correo?: string;
  clave?: string;
}

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function validarCampos(correo: string, clave: string): ErroresFormulario {
  const errores: ErroresFormulario = {};
  const correoLimpio = correo.trim();

  if (!correoLimpio) {
    errores.correo = "Ingresa tu correo electrónico.";
  } else if (!REGEX_CORREO.test(correoLimpio)) {
    errores.correo = "Ingresa un correo válido (ej. admin@negocio.cl).";
  }

  if (!clave) {
    errores.clave = "Ingresa tu contraseña.";
  } else if (clave.length < 6) {
    errores.clave = "La contraseña debe tener al menos 6 caracteres.";
  }

  return errores;
}

<<<<<<< HEAD
=======
async function iniciarSesionSupabase(
  correo: string,
  clave: string
): Promise<{ ok: boolean; mensaje?: string }> {
  const supabase = createBrowserSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: correo.trim(),
    password: clave,
  });

  if (error) {
    return {
      ok: false,
      mensaje:
        error.message === 'Invalid login credentials'
          ? 'Correo o contraseña incorrectos.'
          : 'Error al iniciar sesión. Intenta de nuevo.',
    };
  }

  return { ok: true };
}

>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion
export function LoginAdminForm() {
  const router = useRouter();
  const reducido = useReducedMotion();

  const correoRef = useRef<HTMLInputElement>(null);
  const claveRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { hidratado, sesion } = useSesionAdmin();
  const [modo, setModo] = useState<"login" | "recuperar" | "bienvenida">("login");
  const [usuarioBienvenida, setUsuarioBienvenida] = useState<string | null>(null);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mostrarClave, setMostrarClave] = useState(false);
  const [mayusculasActivas, setMayusculasActivas] = useState(false);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [sacudirForm, setSacudirForm] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Estados de la mascota reloj y botón puerta (inspirado en den-login)
  const [campoActivo, setCampoActivo] = useState<"correo" | "clave" | null>(null);
  const [mascotaFeliz, setMascotaFeliz] = useState(false);
  const [parpadeando, setParpadeando] = useState(false);
  const [puertaEstado, setPuertaEstado] = useState<{
    dooropen: boolean;
    walking: boolean;
    out: boolean;
  }>({ dooropen: false, walking: false, out: false });

  // Refs mutables para el loop rAF de seguimiento ocular sin re-renders
  const eyeModeRef = useRef<"cursor" | "caret" | "up">("cursor");
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const correoLenRef = useRef(0);
  const kickEyesRef = useRef<() => void>(() => {});

  const mostrarBienvenida =
    modo === "bienvenida" || (!cargando && hidratado && Boolean(sesion));
  const nombreBienvenida =
    usuarioBienvenida || sesion?.nombre || sesion?.correo || "Usuario";

  const estadoMascota: "idle" | "cover" | "peek" | "happy" =
    mascotaFeliz || mostrarBienvenida
      ? "happy"
      : campoActivo === "clave" && modo === "login"
        ? mostrarClave
          ? "peek"
          : "cover"
        : "idle";

  useEffect(() => {
    correoLenRef.current = correo.length;
    kickEyesRef.current();
  }, [correo]);

  useEffect(() => {
    if (campoActivo === "clave" && modo === "login") {
      eyeModeRef.current = mostrarClave ? "up" : "cursor";
    } else if (campoActivo === "correo") {
      eyeModeRef.current = "caret";
    } else {
      eyeModeRef.current = "cursor";
    }
    kickEyesRef.current();
  }, [campoActivo, mostrarClave, modo]);

  // Seguimiento ocular rAF + brillo en tarjeta + parallax de la mascota
  useEffect(() => {
    if (reducido) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const MAX_X = 5;
    const MAX_Y = 5;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rafId: number | null = null;

    const computeTarget = () => {
      const mode = eyeModeRef.current;
      if (mode === "caret") {
        const ratio = Math.min(correoLenRef.current / 28, 1);
        tx = -MAX_X + ratio * (MAX_X * 2);
        ty = 3.5;
        return;
      }
      if (mode === "up") {
        tx = 0;
        ty = -4.5;
        return;
      }
      const pointer = pointerRef.current;
      const stage = stageRef.current;
      if (!pointer || !stage) {
        tx = 0;
        ty = 0;
        return;
      }
      const r = stage.getBoundingClientRect();
      const centerX = r.left + r.width / 2;
      const centerY = r.top + r.height * 0.46;
      const dx = pointer.x - centerX;
      const dy = pointer.y - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      tx = (dx / dist) * MAX_X * Math.min(dist / 260, 1);
      ty = (dy / dist) * MAX_Y * Math.min(dist / 260, 1);
    };

    const eyeLoop = () => {
      computeTarget();
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      if (mascotRef.current) {
        mascotRef.current.style.setProperty("--px", `${cx.toFixed(2)}px`);
        mascotRef.current.style.setProperty("--py", `${cy.toFixed(2)}px`);
      }
      const settled = Math.abs(tx - cx) < 0.02 && Math.abs(ty - cy) < 0.02;
      if (settled && eyeModeRef.current === "cursor" && !pointerRef.current) {
        rafId = null;
      } else {
        rafId = requestAnimationFrame(eyeLoop);
      }
    };

    const kick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(eyeLoop);
      }
    };
    kickEyesRef.current = kick;
    kick();

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      kick();

      if (cardRef.current) {
        const r = cardRef.current.getBoundingClientRect();
        cardRef.current.style.setProperty(
          "--mx",
          `${((e.clientX - r.left) / r.width) * 100}%`
        );
        cardRef.current.style.setProperty(
          "--my",
          `${((e.clientY - r.top) / r.height) * 100}%`
        );
      }

      if (stageRef.current) {
        stageRef.current.style.setProperty(
          "--fox-x",
          `${(e.clientX / window.innerWidth - 0.5) * 10}px`
        );
        stageRef.current.style.setProperty(
          "--fox-y",
          `${(e.clientY / window.innerHeight - 0.5) * 6}px`
        );
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current = null;
    };

    if (fine) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (fine) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [reducido]);

  // Parpadeo natural de la mascota reloj
  useEffect(() => {
    if (reducido) return;
    let blinkTimer: ReturnType<typeof setTimeout>;
    let unblinkTimer: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => {
        if (estadoMascota !== "cover" && estadoMascota !== "happy") {
          setParpadeando(true);
          unblinkTimer = setTimeout(() => setParpadeando(false), 130);
        }
        scheduleBlink();
      }, 2600 + Math.random() * 3400);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(unblinkTimer);
    };
  }, [reducido, estadoMascota]);

  // Redirección automática tras mostrar el saludo de bienvenida
  useEffect(() => {
    if (!mostrarBienvenida) return;
    const timer = setTimeout(() => {
      router.replace("/admin/panel");
    }, 1500);
    return () => clearTimeout(timer);
  }, [mostrarBienvenida, router]);

  function actualizarMayusculas(e: KeyboardEvent<HTMLInputElement>) {
    setMayusculasActivas(e.getModifierState("CapsLock"));
  }

  function dispararSacudida() {
    setSacudirForm(true);
    setTimeout(() => setSacudirForm(false), 320);
  }

  function cambiarModo(nuevoModo: "login" | "recuperar") {
    setModo(nuevoModo);
    setErrores({});
    setErrorGeneral(null);
    setMensajeExito(null);
    setCampoActivo(null);
  }

  const animarPuertaExito = useCallback(async () => {
    if (reducido) {
      setPuertaEstado({ dooropen: true, walking: false, out: false });
      await esperar(240);
    } else {
      setPuertaEstado({ dooropen: true, walking: false, out: false });
      await esperar(360);
      setPuertaEstado({ dooropen: true, walking: true, out: false });
      await esperar(60);
      setPuertaEstado({ dooropen: true, walking: true, out: true });
      await esperar(720);
      setPuertaEstado({ dooropen: false, walking: false, out: true });
      await esperar(260);
    }
    setMascotaFeliz(true);
  }, [reducido]);

  async function manejarSubmitLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cargando) return;

    setErrorGeneral(null);
    const nuevosErrores = validarCampos(correo, clave);

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      dispararSacudida();
      if (nuevosErrores.correo) {
        correoRef.current?.focus();
      } else if (nuevosErrores.clave) {
        claveRef.current?.focus();
      }
      return;
    }

    setErrores({});
    setCampoActivo(null);
    setCargando(true);

    try {
      const resultado = await iniciarSesionAdmin(correo, clave);

      if (resultado.error) {
        setErrorGeneral(resultado.error);
        dispararSacudida();
        setCargando(false);
        return;
      }

      await animarPuertaExito();
      setUsuarioBienvenida(resultado.nombre || correo.trim());
      setModo("bienvenida");
      setCargando(false);
    } catch {
      setErrorGeneral("Error de conexión con Supabase. Intenta nuevamente.");
      dispararSacudida();
      setCargando(false);
    }
  }

  async function manejarSubmitRecuperar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cargando) return;

    setErrorGeneral(null);
    setMensajeExito(null);

    const correoLimpio = correo.trim();
    if (!correoLimpio || !REGEX_CORREO.test(correoLimpio)) {
      setErrores({
        correo: "Ingresa un correo válido para enviarte el enlace.",
      });
      dispararSacudida();
      correoRef.current?.focus();
      return;
    }

    setErrores({});
    setCargando(true);

<<<<<<< HEAD
    try {
      const resultado = await solicitarRecuperacionClave(correoLimpio);
      if (resultado.error) {
        setErrorGeneral(resultado.error);
        dispararSacudida();
        setCargando(false);
        return;
      }

      setMensajeExito(
        `Enviamos un enlace de recuperación a ${correoLimpio}. Revisa tu bandeja de entrada.`
      );
      setCargando(false);
    } catch {
      setErrorGeneral("Error al conectar con Supabase. Intenta nuevamente.");
      dispararSacudida();
      setCargando(false);
=======
    const resultado = await iniciarSesionSupabase(correo, clave);

    if (resultado.ok) {
      router.replace("/admin/panel");
      return;
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion
    }
  }

  const clasesPuerta = [
    "doorbtn",
    puertaEstado.dooropen ? "dooropen" : "",
    puertaEstado.walking ? "walking" : "",
    puertaEstado.out ? "out" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] text-slate-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      <AdminLoginNavbar />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:py-16">
        {/* Fondo arquitectónico sutil */}
        <div
          aria-hidden="true"
          className="login-bg-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(13,148,136,0.08),transparent)] dark:bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(20,184,166,0.11),transparent)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Columna editorial izquierda: sobria, sin caja chillona */}
          <motion.aside
            initial={reducido ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="hidden flex-col lg:col-span-5 lg:flex"
          >
<<<<<<< HEAD
<<<<<<< HEAD
            <div className="flex items-center justify-between border-b border-[#0891B2]/15 pb-4 dark:border-[#00D2D3]/20">
              <div>
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#0891B2] uppercase dark:text-[#00D2D3]">
                  Motor de agenda · Control y avisos
                </span>
                <h2 className="mt-1 text-xl font-black tracking-tight text-[#121316] dark:text-white">
                  Todo lo que controlas en tu panel
                </h2>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#121316] text-[#00D2D3] dark:bg-[#00D2D3] dark:text-[#121316]">
                <CalendarClock className="h-5 w-5" />
              </span>
=======
            <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
            <p className="mt-1 text-sm text-[#5B6B79] dark:text-[#9AACB8]">
              Acceso solo para administradores.
            </p>

            {/* Credenciales ficticias de prueba */}
            <div className="mt-4 rounded-lg border border-[#C9E1E4] bg-[#F2F8F9] p-3 text-xs text-[#14202B] dark:border-[#244B52] dark:bg-[#10262A] dark:text-[#D5E6E9]">
              <p className="font-semibold text-[#0F4C55] dark:text-[#6CC0CC]">
                Credenciales de prueba (Supabase Auth)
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
>>>>>>> origin/cristianm/21-12-2026/autenticacion-gestion
            </div>

            <div className="grid gap-3">
              <div className="rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5 dark:border-white/10 dark:bg-[#121316]/75">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#121316] text-[#00D2D3]">
                    <Radio className="h-4 w-4" />
                  </span>
                  <div>
                    <strong className="block text-xs font-bold text-[#121316] dark:text-white">
                      Agenda en tiempo real
                    </strong>
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                      Confirma, reagenda o cancela citas al instante con sincronización automática.
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-[#121316] p-3.5 text-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#00D2D3]/30">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D2D3]" />
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[#00D2D3]">
                    BLOQUEO ANTI-CHOQUES
=======
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-600 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
              Panel administrativo
            </div>

            <h2 className="text-[28px] leading-[1.18] font-bold tracking-[-0.025em] text-slate-900 dark:text-zinc-50">
              Tu agenda bajo control, en tiempo real.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-zinc-400">
              Centraliza confirmaciones, bloqueos horarios y recordatorios desde
              un solo lugar.
            </p>

            <ul className="mt-8 divide-y divide-slate-200/80 border-y border-slate-200/80 dark:divide-white/[0.07] dark:border-white/[0.07]">
              <li className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900 dark:text-teal-400">
                  <Radio className="h-4 w-4" />
                </span>
                <div>
                  <strong className="block text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    Agenda en tiempo real
                  </strong>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500 dark:text-zinc-400">
                    Confirma, reagenda o cancela citas al instante con
                    sincronización automática.
>>>>>>> Joser/19-12-2026/Login-diseño-y-conecciones
                  </span>
                </div>
              </li>

              <li className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900 dark:text-teal-400">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div>
                  <strong className="block text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    Protección anti-choques
                  </strong>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500 dark:text-zinc-400">
                    Restricción única en PostgreSQL para impedir reservas
                    duplicadas en un mismo bloque.
                  </span>
                </div>
              </li>

              <li className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900 dark:text-teal-400">
                  <BellRing className="h-4 w-4" />
                </span>
                <div>
                  <strong className="block text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    Recordatorios automáticos
                  </strong>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500 dark:text-zinc-400">
                    Avisos por WhatsApp (24 h y 2 h) y correo con trazabilidad
                    de entrega.
                  </span>
                </div>
              </li>

              <li className="flex items-start gap-3.5 py-4">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs dark:border-white/[0.08] dark:bg-zinc-900 dark:text-teal-400">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <strong className="block text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    Acceso seguro
                  </strong>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500 dark:text-zinc-400">
                    Autenticación gestionada con Supabase Auth y políticas por
                    rol.
                  </span>
                </div>
              </li>
            </ul>

            <p className="mt-5 font-mono text-[11px] tracking-wide text-slate-400 dark:text-zinc-500">
              Supabase Auth · RLS activo · PostgreSQL
            </p>
          </motion.aside>

          {/* Derecha: mascota reloj + tarjeta de login estilo den-login */}
          <div className="mx-auto w-full max-w-[420px] lg:col-span-7 lg:ml-auto">
            <div className="den-auth">
              <RelojMascota
                stageRef={stageRef}
                mascotRef={mascotRef}
                estado={estadoMascota}
                parpadeando={parpadeando}
              />

              <motion.div
                ref={cardRef}
                initial={reducido ? false : { opacity: 0, y: 20, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="den-card rounded-2xl border border-slate-200/90 bg-white px-7 pt-14 pb-8 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_50px_-24px_rgba(15,23,42,0.14)] sm:px-9 dark:border-white/[0.08] dark:bg-[#111113] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset,0_24px_60px_-24px_rgba(0,0,0,0.85)]"
              >
                <span className="den-card__sheen" aria-hidden="true" />

                <AnimatePresence mode="wait">
                  {mostrarBienvenida ? (
                    <motion.div
                      key="vista-bienvenida"
                      initial={reducido ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="relative z-10 py-6 text-center"
                    >
                      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/25 dark:bg-teal-500/10 dark:text-teal-400">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                        Hola, bienvenido, {nombreBienvenida}
                      </h1>
                      <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                        Redirigiendo al panel de administración...
                      </p>
                      <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Preparando tu espacio de trabajo</span>
                      </div>
                    </motion.div>
                  ) : modo === "login" ? (
                    <motion.div
                      key="vista-login"
                      initial={reducido ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="relative z-10"
                    >
                      <div className="mb-6 text-center">
                        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-slate-900 dark:text-zinc-50">
                          Iniciar sesión
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400">
                          Ingresa con tu cuenta de administrador.
                        </p>
                      </div>

                      <motion.form
                        onSubmit={manejarSubmitLogin}
                        noValidate
                        animate={
                          sacudirForm && !reducido
                            ? { x: [-6, 6, -4, 4, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.28 }}
                        className="space-y-4"
                      >
                        <AnimatePresence mode="wait">
                          {errorGeneral && (
                            <motion.div
                              key="error-banner"
                              role="alert"
                              aria-live="assertive"
                              initial={reducido ? false : { opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
                            >
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                              <span>{errorGeneral}</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div>
                          <div
                            className={`den-field ${
                              errores.correo ? "is-error" : ""
                            }`}
                          >
                            <Mail
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
                            />
                            <input
                              ref={correoRef}
                              id="admin-correo"
                              name="correo"
                              type="email"
                              autoComplete="email"
                              placeholder=" "
                              disabled={cargando}
                              value={correo}
                              onFocus={() => setCampoActivo("correo")}
                              onBlur={() =>
                                setCampoActivo((prev) =>
                                  prev === "correo" ? null : prev
                                )
                              }
                              onChange={(e) => {
                                setCorreo(e.target.value);
                                if (errores.correo) {
                                  setErrores((prev) => ({
                                    ...prev,
                                    correo: undefined,
                                  }));
                                }
                              }}
                              aria-invalid={Boolean(errores.correo)}
                              aria-describedby={
                                errores.correo ? "error-correo" : undefined
                              }
                            />
                            <label htmlFor="admin-correo">
                              Correo electrónico
                            </label>
                          </div>
                          {errores.correo && (
                            <p
                              id="error-correo"
                              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                              {errores.correo}
                            </p>
                          )}
                        </div>

                        <div>
                          <div
                            className={`den-field den-field--pass ${
                              errores.clave ? "is-error" : ""
                            }`}
                          >
                            <Lock
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
                            />
                            <input
                              ref={claveRef}
                              id="admin-clave"
                              name="clave"
                              type={mostrarClave ? "text" : "password"}
                              autoComplete="current-password"
                              placeholder=" "
                              disabled={cargando}
                              value={clave}
                              onFocus={() => setCampoActivo("clave")}
                              onBlur={() =>
                                setCampoActivo((prev) =>
                                  prev === "clave" ? null : prev
                                )
                              }
                              onKeyUp={actualizarMayusculas}
                              onChange={(e) => {
                                setClave(e.target.value);
                                if (errores.clave) {
                                  setErrores((prev) => ({
                                    ...prev,
                                    clave: undefined,
                                  }));
                                }
                              }}
                              aria-invalid={Boolean(errores.clave)}
                              aria-describedby={
                                errores.clave ? "error-clave" : undefined
                              }
                            />
                            <label htmlFor="admin-clave">Contraseña</label>
                            <button
                              type="button"
                              onClick={() => {
                                setMostrarClave((prev) => !prev);
                                claveRef.current?.focus();
                              }}
                              aria-pressed={mostrarClave}
                              aria-label={
                                mostrarClave
                                  ? "Ocultar contraseña"
                                  : "Ver contraseña"
                              }
                              className="absolute top-1/2 right-2.5 z-10 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-zinc-500 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                            >
                              {mostrarClave ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>

                          {mayusculasActivas && (
                            <p className="mt-1.5 font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                              Bloq Mayús activado
                            </p>
                          )}
                          {errores.clave && (
                            <p
                              id="error-clave"
                              className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                            >
                              {errores.clave}
                            </p>
                          )}
                        </div>

                        <div className="pt-1">
                          <button
                            type="submit"
                            disabled={cargando}
                            className={clasesPuerta}
                          >
                            <span className="doorbtn__label">
                              {cargando
                                ? puertaEstado.dooropen
                                  ? "Entrando al panel..."
                                  : "Verificando credenciales..."
                                : "Iniciar sesión"}
                            </span>
                            <span className="dooric" aria-hidden="true">
                              <span className="dooric__frame">
                                <span className="dooric__glow" />
                              </span>
                              <span className="dooric__panel">
                                <span className="dooric__handle" />
                              </span>
                              <span className="dooric__person">
                                <svg
                                  viewBox="0 0 26 44"
                                  width="17"
                                  height="29"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.7"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <g className="person">
                                    <g className="person__bob">
                                      <g className="leg leg--back">
                                        <line x1="13" y1="25" x2="13" y2="34" />
                                        <g className="shin">
                                          <line
                                            x1="13"
                                            y1="34"
                                            x2="13"
                                            y2="42.5"
                                          />
                                        </g>
                                      </g>
                                      <g className="arm arm--back">
                                        <line
                                          x1="13"
                                          y1="14.5"
                                          x2="13"
                                          y2="24"
                                        />
                                      </g>
                                      <circle
                                        cx="13"
                                        cy="7"
                                        r="4"
                                        fill="currentColor"
                                        stroke="none"
                                      />
                                      <line x1="13" y1="11" x2="13" y2="25.5" />
                                      <g className="leg leg--front">
                                        <line x1="13" y1="25" x2="13" y2="34" />
                                        <g className="shin">
                                          <line
                                            x1="13"
                                            y1="34"
                                            x2="13"
                                            y2="42.5"
                                          />
                                        </g>
                                      </g>
                                      <g className="arm arm--front">
                                        <line
                                          x1="13"
                                          y1="14.5"
                                          x2="13"
                                          y2="24"
                                        />
                                      </g>
                                    </g>
                                  </g>
                                </svg>
                              </span>
                            </span>
                          </button>
                        </div>

                        <div className="pt-1 text-center">
                          <button
                            type="button"
                            onClick={() => cambiarModo("recuperar")}
                            className="text-[13px] font-medium text-slate-500 transition-colors hover:text-slate-900 hover:underline dark:text-zinc-400 dark:hover:text-teal-400"
                          >
                            ¿Olvidaste tu contraseña?
                          </button>
                        </div>
                      </motion.form>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="vista-recuperar"
                      initial={reducido ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="relative z-10"
                    >
                      <div className="mb-6 text-center">
                        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 dark:text-zinc-50">
                          Recuperar contraseña
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400">
                          Ingresa tu correo y te enviaremos un enlace para
                          restablecerla.
                        </p>
                      </div>

                      <motion.form
                        onSubmit={manejarSubmitRecuperar}
                        noValidate
                        animate={
                          sacudirForm && !reducido
                            ? { x: [-6, 6, -4, 4, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.28 }}
                        className="space-y-4"
                      >
                        <AnimatePresence mode="wait">
                          {errorGeneral && (
                            <motion.div
                              key="error-rec"
                              role="alert"
                              initial={reducido ? false : { opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
                            >
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                              <span>{errorGeneral}</span>
                            </motion.div>
                          )}
                          {mensajeExito && (
                            <motion.div
                              key="ok-rec"
                              role="status"
                              initial={reducido ? false : { opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-[13px] font-medium text-teal-900 dark:border-teal-500/25 dark:bg-teal-500/10 dark:text-teal-200"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" />
                              <span>{mensajeExito}</span>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div>
                          <div
                            className={`den-field ${
                              errores.correo ? "is-error" : ""
                            }`}
                          >
                            <Mail
                              aria-hidden="true"
                              className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
                            />
                            <input
                              ref={correoRef}
                              id="recuperar-correo"
                              name="correo"
                              type="email"
                              autoComplete="email"
                              placeholder=" "
                              disabled={cargando}
                              value={correo}
                              onFocus={() => setCampoActivo("correo")}
                              onBlur={() =>
                                setCampoActivo((prev) =>
                                  prev === "correo" ? null : prev
                                )
                              }
                              onChange={(e) => {
                                setCorreo(e.target.value);
                                if (errores.correo) {
                                  setErrores((prev) => ({
                                    ...prev,
                                    correo: undefined,
                                  }));
                                }
                              }}
                              aria-invalid={Boolean(errores.correo)}
                            />
                            <label htmlFor="recuperar-correo">
                              Correo electrónico
                            </label>
                          </div>
                          {errores.correo && (
                            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                              {errores.correo}
                            </p>
                          )}
                        </div>

                        <motion.button
                          type="submit"
                          disabled={cargando}
                          whileHover={
                            reducido || cargando ? undefined : { scale: 1.01 }
                          }
                          whileTap={
                            reducido || cargando ? undefined : { scale: 0.98 }
                          }
                          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-slate-900 bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                        >
                          {cargando ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Enviando enlace...
                            </>
                          ) : (
                            <>
                              Solicitar nueva contraseña
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </motion.button>

                        <div className="pt-1 text-center">
                          <button
                            type="button"
                            onClick={() => cambiarModo("login")}
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-zinc-400 dark:hover:text-teal-400"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Volver a iniciar sesión
                          </button>
                        </div>
                      </motion.form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
