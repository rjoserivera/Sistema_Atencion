# 🛠️ Tareas iniciales de programación (de lo básico a lo complejo)

Guía paso a paso para arrancar el desarrollo del **Sistema de Agendamiento de Citas**, ordenada desde la configuración básica hasta las integraciones más complejas.

> 📌 **Referencia rápida:** Este listado aterriza en código lo definido en el [README](README.md), [02 · Requisitos](docs/02-requisitos.md), [05 · Modelo de datos](docs/05-modelo-datos.md), [06 · Arquitectura](docs/06-arquitectura.md) y [08 · Plan de trabajo](docs/08-plan-de-trabajo.md).
>
> 📊 **Estado actualizado al 26/12/2026 (rama `Release/26-12-2026`):**
> - **Completado:** Nivel 1 (excepto `1.5`), Nivel 2 completo, Nivel 3 (Segmentos A, B, C y portada `3.D2`), Nivel 4 completo y Nivel 5 completo.
> - **Pendiente:** `1.5` (Vercel), `3.D1` / `3.D3` / `3.D4` (UI compartida y plantilla de correo), Nivel 6 completo (Realtime, Resend/Brevo, Twilio, cron `/api/recordatorios` y estados reales) y Nivel 7 completo (pruebas integrales y producción).
> - **Extra ya integrado fuera de la lista original:** `GET /api/resumen-publico` conectado a la portada (`src/lib/resumen-publico.ts`), página `404` / error interactiva (`Sleuth404`) y migración `20261219000001_ajustes_schema.sql`.

---

## 🟢 Nivel 1: Preparación del entorno y proyecto base (Lo más básico)

Antes de escribir funcionalidades, todo el equipo necesita la misma base funcionando.

- [x] ✅ **1.1 Crear el proyecto en Next.js con TypeScript y Tailwind CSS**
  - Inicializar la aplicación (`App Router`, `TypeScript`, `Tailwind CSS`, `src/`).
  - Verificar que `npm run dev` levante correctamente en `http://localhost:3000`.
- [x] ✅ **1.2 Definir la estructura de carpetas inicial**
  - Crear las carpetas base: `src/app/(cliente)/`, `src/app/admin/`, `src/app/api/`, `src/components/`, `src/lib/`, `src/types/` y `supabase/migrations/`.
- [x] ✅ **1.3 Configurar variables de entorno y seguridad base**
  - Crear `.env.example` con todas las variables necesarias sin valores reales (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TWILIO_*`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`).
  - Verificar que `.env.local` esté ignorado en `.gitignore`.
- [x] ✅ **1.4 Conectar Git / SourceTree y crear `base-inicial`**
  - Repositorio conectado con ramas por integrante integradas en `Release/26-12-2026` (usando `main` como base; ver [09 · Guía de ramas](docs/09-guia-de-ramas.md)).
- [ ] **1.5 Primer despliegue vacío en Vercel**
  - Pendiente verificar/conectar el repositorio a Vercel y comprobar que la aplicación compila y se publica sin errores.

---

## 🟡 Nivel 2: Base de datos y tipos en TypeScript

Definir la estructura de datos antes de construir pantallas o endpoints evita retrabajo.

- [x] ✅ **2.1 Crear proyecto de Supabase (entorno de desarrollo)**
  - Obtener URL y claves (`anon` y `service_role`) y probar la conexión desde Next.js.
- [x] ✅ **2.2 Crear las tablas iniciales en `supabase/migrations/`**
  - `clientes` (`id`, `nombre`, `telefono`, `correo`, `acepta_avisos`, `creado_en`).
  - `citas` (`id`, `cliente_id`, `inicio`, `fin`, `estado`, `token_gestion`, `creada_en`).
  - `notificaciones` (`id`, `cita_id`, `tipo`, `canal`, `estado`, `detalle_error`, `enviada_en`).
  - `horarios` (`id`, `dia_semana`, `hora_apertura`, `hora_cierre`, `duracion_minutos`).
  - `bloqueos` (`id`, `fecha`, `motivo`).
- [x] ✅ **2.3 Cargar datos de prueba (seed)**
  - Insertar horarios de atención por defecto (ej. bloques de 30 min) y un par de bloqueos/citas de ejemplo para poder probar desde el día 1.
- [x] ✅ **2.4 Configurar clientes de Supabase en `src/lib/`**
  - Cliente público (navegador) con `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - Cliente administrador (solo servidor) con `SUPABASE_SERVICE_ROLE_KEY`.
- [x] ✅ **2.5 Definir los tipos de TypeScript en `src/types/`**
  - Interfaces/tipos para `Cliente`, `Cita`, `Notificacion`, `Horario`, `Bloqueo` y estados (`confirmada`, `cancelada`, `atendida`).

---

## 🟠 Nivel 3: Pantallas estáticas y diseño UI (4 segmentos en paralelo, sin choques)

Con el Nivel 1 y el Nivel 2 listos, cada integrante toma **un segmento propio** con carpetas y rutas separadas para diseñar y programar su parte (Tailwind CSS + diseño responsivo en celular y computador) usando datos ficticios (*mock*) y siguiendo [07 · Mockups](docs/07-mockups.md).

> 🛡️ **Reglas anti-choques para trabajar en paralelo:**
> 1. Cada integrante crea su rama personal desde `base-inicial` (ej. `joseph-r-2026-12-13-ui-base`).
> 2. Cada uno trabaja **solo dentro de sus rutas y carpeta de componentes** asignadas abajo.
> 3. Nadie edita `src/types/index.ts`, `src/app/layout.tsx`, `src/app/globals.css` ni `supabase/migrations/` sin avisar antes al grupo.

### 🧩 Segmento A — Flujo de reserva del cliente (`M01`, `M02`, `M03`) *(Integrante A)*
* **Rutas propias:** `src/app/(cliente)/reservar/page.tsx`
* **Componentes propios:** `src/components/reserva/`
* **Tareas:**
  - [x] ✅ **3.A1** Diseñar la pantalla **M01**: calendario/selector de fecha y grilla de bloques horarios (disponible, seleccionado, ocupado).
  - [x] ✅ **3.A2** Diseñar la pantalla **M02**: formulario con nombre, teléfono (`+56 9 ...`), correo y checkbox de consentimiento (Ley 21.719).
  - [x] ✅ **3.A3** Diseñar la pantalla **M03**: vista de confirmación con resumen de fecha/hora y botón para volver al inicio.
  - [x] ✅ **3.A4** Conectar el paso a paso entre M01 → M02 → M03 (ya conectado además a la API de disponibilidad y creación de citas).

### 🧩 Segmento B — Panel del administrador (`M06`) *(Integrante B)*
* **Rutas propias:** `src/app/admin/panel/page.tsx`
* **Componentes propios:** `src/components/admin/`
* **Tareas:**
  - [x] ✅ **3.B1** Diseñar el layout del panel administrativo (encabezado, resumen del día con tarjetas de conteo).
  - [x] ✅ **3.B2** Diseñar la tabla/lista responsiva de citas (en computador tabla, en celular tarjetas) con datos *mock*.
  - [x] ✅ **3.B3** Agregar filtros visuales por fecha y estado (`todas`, `confirmada`, `cancelada`, `atendida`) y buscador por nombre/teléfono.
  - [x] ✅ **3.B4** Diseñar los botones de acción por cita (`Cancelar`, `Reagendar`, `Marcar atendida`) y el indicador visual del estado de avisos (`enviado` / `pendiente` / `fallido`).

### 🧩 Segmento C — Login Admin y Autogestión del cliente (`M05`, `M04`) *(Integrante C)*
* **Rutas propias:** `src/app/admin/login/page.tsx` y `src/app/(cliente)/cita/[token]/page.tsx`
* **Componentes propios:** `src/components/gestion/`
* **Tareas:**
  - [x] ✅ **3.C1** Diseñar la pantalla **M05** (`/admin/login`): rediseño completo con mascota reloj, botón puerta, modo claro/oscuro y estados de error/cargando/recuperación.
  - [x] ✅ **3.C2** Diseñar la pantalla **M04** (`/cita/[token]`): vista pública donde el cliente ve el detalle de su cita y su estado actual.
  - [x] ✅ **3.C3** Diseñar el modal/confirmación para **Cancelar cita** y el selector visual para **Reagendar** a otro horario.
  - [x] ✅ **3.C4** Diseñar el estado de error para token inválido, expirado o cita ya cancelada.

### 🧩 Segmento D — Sistema visual base, Portada y Plantillas de avisos *(Integrante D)*
* **Rutas propias:** `src/app/page.tsx`
* **Componentes propios:** `src/components/ui/` y `src/components/notificaciones/`
* **Tareas:**
  - [ ] **3.D1** Crear los componentes reutilizables en `src/components/ui/`: `Button`, `Input`, `Card`, `Badge` y `Alert` con estilos consistentes en Tailwind. *(Pendiente: no existe `src/components/ui/` todavía).*
  - [x] ✅ **3.D2** Diseñar la portada principal (`src/app/page.tsx`) con información del servicio y accesos claros a **Reservar cita** (`/reservar`) y **Panel administrador** (`/admin/login`). *(Además conectada en vivo con `/api/resumen-publico`).*
  - [ ] **3.D3** Diseñar la plantilla visual del correo de confirmación (HTML limpio para Resend/Brevo) en `src/components/notificaciones/` con datos *mock*. *(Pendiente: no existe `src/components/notificaciones/` todavía).*
  - [ ] **3.D4** Definir la paleta de colores/tipografía base y documentar brevemente los componentes `ui/` para que A, B y C los reutilicen al integrar. *(Parcial: paleta base en `src/app/globals.css`, pendiente documentación de `ui/`).*

---

## 🔵 Nivel 4: Lógica de negocio, zona horaria y API (Complejidad media)

Conectar las pantallas con la base de datos y hacer cumplir las reglas de negocio (`RN01`–`RN08`).

- [x] ✅ **4.1 Utilidades de fechas y zona horaria (`America/Santiago`)**
  - Guardar siempre en UTC en PostgreSQL y convertir a hora de Chile al mostrar y calcular bloques (`RNF11`).
- [x] ✅ **4.2 Endpoint de disponibilidad (`GET /api/disponibilidad`)** *(Integrante A)*
  - Leer `horarios`, `bloqueos` y `citas` activas del día elegido.
  - Calcular bloques libres de 30 minutos (`RN01`), excluyendo horas pasadas (`RN02`) y respetando la anticipación mínima (`RN03`).
- [x] ✅ **4.3 Endpoint de creación de cita (`POST /api/citas`)** *(Integrante A)*
  - Validar formato de datos (nombre, teléfono internacional, correo) y consentimiento (`RN08`).
  - Crear o reutilizar cliente y guardar la cita generando su `token_gestion`.
- [x] ✅ **4.4 Protección anti doble reserva en PostgreSQL (`RF03` / `RNF07`)** *(Integrante A)*
  - Crear el índice único parcial `citas_inicio_activa` sobre `citas (inicio) where estado <> 'cancelada'`.
  - Capturar en la API el error de clave duplicada de PostgreSQL y devolver un mensaje claro al usuario ("Ese horario acaba de ser reservado").

---

## 🟣 Nivel 5: Autenticación, permisos y gestión de citas (Complejidad media-alta)

Asegurar que solo el administrador acceda a los datos sensibles y que el cliente solo gestione su propia cita.

- [x] ✅ **5.1 Autenticación con Supabase Auth (`RF06`)** *(Integrante C)*
  - `/admin/login` conectado a Supabase Auth (`signInWithPassword` y recuperación de contraseña).
  - Usuario administrador de prueba creado y confirmado en Supabase (`admin@negocio.cl`).
- [x] ✅ **5.2 Protección de rutas del panel y API (`RNF03`)** *(Integrante C)*
  - `src/middleware.ts` con `@supabase/ssr`, `src/lib/supabase/server.ts`, `src/lib/supabase/auth-admin.ts` y `AdminAuthGuard.tsx`.
- [x] ✅ **5.3 Políticas de seguridad RLS en Supabase**
  - Row Level Security habilitado y políticas definidas en `supabase/migrations/20261213000001_initial_schema.sql`.
- [x] ✅ **5.4 Cancelar y reagendar por enlace personal (`RF08`)** *(Integrante C)*
  - Implementado en `src/app/api/citas/[token]/route.ts`.
- [x] ✅ **5.5 Cancelar, reagendar y configurar horarios desde el panel (`RF09`, `RF11`, `RF12`)** *(Integrante C / B)*
  - Endpoints listos: `src/app/api/admin/citas/[id]/route.ts`, `src/app/api/admin/horarios/route.ts`, `src/app/api/admin/bloqueos/route.ts` y `src/app/api/admin/bloqueos/[fecha]/route.ts`. *(Falta conectar la UI del panel en `src/components/admin/` a estos endpoints reales y quitar `mockData.ts`).*

---

## 🔴 Nivel 6: Tiempo real, mensajería externa y tareas programadas (Lo más complejo)

Integrar servicios de terceros, manejo de fallos y procesos automáticos en segundo plano.

- [ ] **6.1 Panel en tiempo real con Supabase Realtime (`RF07`)** *(Asignado a: Freddy)*
  - Suscribir el panel administrativo a cambios (`INSERT` / `UPDATE`) en la tabla `citas` (y `notificaciones`) para que la agenda se actualice sin recargar la página.
- [ ] **6.2 Envío de correo de confirmación (`RF04`)** *(Asignado a: José Rivera)*
  - Integrar **Resend** (o **Brevo**) en `src/lib/` para enviar el correo al confirmar una cita, incluyendo el enlace con `token_gestion`.
  - Manejar errores sin romper la reserva (`RNF08`) y registrar el resultado en `notificaciones`.
- [ ] **6.3 Integración de WhatsApp con Twilio (`RF05`)** *(Asignado a: Christian Machuca)*
  - Configurar cliente de Twilio en `src/lib/` y probar plantillas aprobadas en entorno sandbox/pruebas.
- [ ] **6.4 Endpoint y tarea programada de recordatorios (`/api/recordatorios`)** *(Asignado a: Matías Zurita)*
  - Validar cabecera con `CRON_SECRET` (`RNF05`).
  - Buscar citas `confirmada` próximas a **24 h** y **2 h**, filtrando clientes con `acepta_avisos = true` (`RN08`) y evitando duplicados con el índice único (`cita_id`, `tipo`, `canal`).
  - Respetar la regla `RN05` (si se agenda con menos de 24 h, solo enviar el recordatorio de 2 h) y `RN06` (no enviar si está cancelada).
  - Configurar el cron en Supabase (o Vercel Cron) para ejecutar la ruta cada pocos minutos.
- [ ] **6.5 Visualización de estado de envíos en el panel (`RF10`)** *(Dependencia: se realiza cuando José Rivera termine la 6.2)*
  - Mostrar en el panel si cada confirmación o recordatorio quedó `pendiente`, `enviado` o `fallido` (y su `detalle_error`).

---

## 🏁 Nivel 7: Pruebas integrales y cierre

Validar el sistema completo antes de pasar el release final a `main`.

- [ ] **7.1 Prueba de concurrencia (doble reserva simultánea)**
  - Simular dos peticiones al mismo tiempo para el mismo bloque horario y comprobar que solo una se guarda.
- [ ] **7.2 Pruebas de borde y seguridad**
  - Intentar agendar fechas pasadas, acceder a `/admin` sin sesión, usar un `token_gestion` inválido y llamar a `/api/recordatorios` sin `CRON_SECRET`.
- [ ] **7.3 Verificación móvil y de flujo completo**
  - Probar el recorrido entero desde un celular: agendar → recibir correo → ver en panel en tiempo real → reagendar/cancelar → verificar recordatorios.
- [ ] **7.4 Despliegue de producción en Vercel**
  - Cargar variables de entorno de producción, verificar cron activo y validar la demo final.
