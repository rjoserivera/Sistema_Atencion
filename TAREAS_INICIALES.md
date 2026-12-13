# 🛠️ Tareas iniciales de programación (de lo básico a lo complejo)

Guía paso a paso para arrancar el desarrollo del **Sistema de Agendamiento de Citas**, ordenada desde la configuración básica hasta las integraciones más complejas.

> 📌 **Referencia rápida:** Este listado aterriza en código lo definido en el [README](README.md), [02 · Requisitos](docs/02-requisitos.md), [05 · Modelo de datos](docs/05-modelo-datos.md), [06 · Arquitectura](docs/06-arquitectura.md) y [08 · Plan de trabajo](docs/08-plan-de-trabajo.md).

---

## 🟢 Nivel 1: Preparación del entorno y proyecto base (Lo más básico)

Antes de escribir funcionalidades, todo el equipo necesita la misma base funcionando.

- [x] **1.1 Crear el proyecto en Next.js con TypeScript y Tailwind CSS**
  - Inicializar la aplicación (`App Router`, `TypeScript`, `Tailwind CSS`, `src/`).
  - Verificar que `npm run dev` levante correctamente en `http://localhost:3000`.
- [x] **1.2 Definir la estructura de carpetas inicial**
  - Crear las carpetas base: `src/app/(cliente)/`, `src/app/admin/`, `src/app/api/`, `src/components/`, `src/lib/`, `src/types/` y `supabase/migrations/`.
- [x] **1.3 Configurar variables de entorno y seguridad base**
  - Crear `.env.example` con todas las variables necesarias sin valores reales (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TWILIO_*`, `RESEND_API_KEY`, `EMAIL_FROM`, `CRON_SECRET`).
  - Verificar que `.env.local` esté ignorado en `.gitignore`.
- [ ] **1.4 Conectar Git / SourceTree y crear `base-inicial`**
  - Subir la estructura base a la rama `base-inicial` para que los 4 integrantes creen sus ramas personales desde ahí (ver [09 · Guía de ramas](docs/09-guia-de-ramas.md)).
- [ ] **1.5 Primer despliegue vacío en Vercel**
  - Conectar el repositorio a Vercel y comprobar que la página inicial compila y se publica sin errores.

---

## 🟡 Nivel 2: Base de datos y tipos en TypeScript

Definir la estructura de datos antes de construir pantallas o endpoints evita retrabajo.

- [x] **2.1 Crear proyecto de Supabase (entorno de desarrollo)**
  - Obtener URL y claves (`anon` y `service_role`) y probar la conexión desde Next.js.
- [x] **2.2 Crear las tablas iniciales en `supabase/migrations/`**
  - `clientes` (`id`, `nombre`, `telefono`, `correo`, `acepta_avisos`, `creado_en`).
  - `citas` (`id`, `cliente_id`, `inicio`, `fin`, `estado`, `token_gestion`, `creada_en`).
  - `notificaciones` (`id`, `cita_id`, `tipo`, `canal`, `estado`, `detalle_error`, `enviada_en`).
  - `horarios` (`id`, `dia_semana`, `hora_apertura`, `hora_cierre`, `duracion_minutos`).
  - `bloqueos` (`id`, `fecha`, `motivo`).
- [x] **2.3 Cargar datos de prueba (seed)**
  - Insertar horarios de atención por defecto (ej. bloques de 30 min) y un par de bloqueos/citas de ejemplo para poder probar desde el día 1.
- [x] **2.4 Configurar clientes de Supabase en `src/lib/`**
  - Cliente público (navegador) con `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - Cliente administrador (solo servidor) con `SUPABASE_SERVICE_ROLE_KEY`.
- [x] **2.5 Definir los tipos de TypeScript en `src/types/`**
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
  - [ ] **3.A1** Diseñar la pantalla **M01**: calendario/selector de fecha y grilla de bloques horarios (disponible, seleccionado, ocupado).
  - [ ] **3.A2** Diseñar la pantalla **M02**: formulario con nombre, teléfono (`+56 9 ...`), correo y checkbox de consentimiento (Ley 21.719).
  - [ ] **3.A3** Diseñar la pantalla **M03**: vista de confirmación con resumen de fecha/hora y botón para volver al inicio.
  - [ ] **3.A4** Conectar el paso a paso entre M01 → M02 → M03 en estado local (*mock*) verificando que se vea bien en celular.

### 🧩 Segmento B — Panel del administrador (`M06`) *(Integrante B)*
* **Rutas propias:** `src/app/admin/panel/page.tsx`
* **Componentes propios:** `src/components/admin/`
* **Tareas:**
  - [ ] **3.B1** Diseñar el layout del panel administrativo (encabezado, resumen del día con tarjetas de conteo).
  - [ ] **3.B2** Diseñar la tabla/lista responsiva de citas (en computador tabla, en celular tarjetas) con datos *mock*.
  - [ ] **3.B3** Agregar filtros visuales por fecha y estado (`todas`, `confirmada`, `cancelada`, `atendida`) y buscador por nombre/teléfono.
  - [ ] **3.B4** Diseñar los botones de acción por cita (`Cancelar`, `Reagendar`, `Marcar atendida`) y el indicador visual del estado de avisos (`enviado` / `pendiente` / `fallido`).

### 🧩 Segmento C — Login Admin y Autogestión del cliente (`M05`, `M04`) *(Integrante C)*
* **Rutas propias:** `src/app/admin/login/page.tsx` y `src/app/(cliente)/cita/[token]/page.tsx`
* **Componentes propios:** `src/components/gestion/`
* **Tareas:**
  - [ ] **3.C1** Diseñar la pantalla **M05** (`/admin/login`): tarjeta centrada de inicio de sesión con correo, contraseña y estados de error/cargando.
  - [ ] **3.C2** Diseñar la pantalla **M04** (`/cita/[token]`): vista pública donde el cliente ve el detalle de su cita y su estado actual.
  - [ ] **3.C3** Diseñar el modal/confirmación para **Cancelar cita** y el selector visual para **Reagendar** a otro horario (*mock*).
  - [ ] **3.C4** Diseñar el estado de error para token inválido, expirado o cita ya cancelada.

### 🧩 Segmento D — Sistema visual base, Portada y Plantillas de avisos *(Integrante D)*
* **Rutas propias:** `src/app/page.tsx`
* **Componentes propios:** `src/components/ui/` y `src/components/notificaciones/`
* **Tareas:**
  - [ ] **3.D1** Crear los componentes reutilizables en `src/components/ui/`: `Button`, `Input`, `Card`, `Badge` y `Alert` con estilos consistentes en Tailwind.
  - [ ] **3.D2** Diseñar la portada principal (`src/app/page.tsx`) con información del servicio y accesos claros a **Reservar cita** (`/reservar`) y **Panel administrador** (`/admin/login`).
  - [ ] **3.D3** Diseñar la plantilla visual del correo de confirmación (HTML limpio para Resend/Brevo) en `src/components/notificaciones/` con datos *mock*.
  - [ ] **3.D4** Definir la paleta de colores/tipografía base y documentar brevemente los componentes `ui/` para que A, B y C los reutilicen al integrar.

---

## 🔵 Nivel 4: Lógica de negocio, zona horaria y API (Complejidad media)

Conectar las pantallas con la base de datos y hacer cumplir las reglas de negocio (`RN01`–`RN08`).

- [ ] **4.1 Utilidades de fechas y zona horaria (`America/Santiago`)**
  - Guardar siempre en UTC en PostgreSQL y convertir a hora de Chile al mostrar y calcular bloques (`RNF11`).
- [ ] **4.2 Endpoint de disponibilidad (`GET /api/disponibilidad`)** *(Integrante A)*
  - Leer `horarios`, `bloqueos` y `citas` activas del día elegido.
  - Calcular bloques libres de 30 minutos (`RN01`), excluyendo horas pasadas (`RN02`) y respetando la anticipación mínima (`RN03`).
- [ ] **4.3 Endpoint de creación de cita (`POST /api/citas`)** *(Integrante A)*
  - Validar formato de datos (nombre, teléfono internacional, correo) y consentimiento (`RN08`).
  - Crear o reutilizar cliente y guardar la cita generando su `token_gestion`.
- [ ] **4.4 Protección anti doble reserva en PostgreSQL (`RF03` / `RNF07`)** *(Integrante A)*
  - Crear el índice único parcial `citas_inicio_activa` sobre `citas (inicio) where estado <> 'cancelada'`.
  - Capturar en la API el error de clave duplicada de PostgreSQL y devolver un mensaje claro al usuario ("Ese horario acaba de ser reservado").

---

## 🟣 Nivel 5: Autenticación, permisos y gestión de citas (Complejidad media-alta)

Asegurar que solo el administrador acceda a los datos sensibles y que el cliente solo gestione su propia cita.

- [ ] **5.1 Autenticación con Supabase Auth (`RF06`)** *(Integrante C)*
  - Conectar `/admin/login` con Supabase Auth.
  - Crear usuario administrador de prueba en Supabase.
- [ ] **5.2 Protección de rutas del panel y API (`RNF03`)** *(Integrante C)*
  - Middleware o verificación de sesión en servidor para bloquear `/admin/*` y endpoints administrativos si no hay sesión activa.
- [ ] **5.3 Políticas de seguridad RLS en Supabase**
  - Activar Row Level Security en todas las tablas según la matriz de [05 · Modelo de datos](docs/05-modelo-datos.md).
- [ ] **5.4 Cancelar y reagendar por enlace personal (`RF08`)** *(Integrante C)*
  - Endpoints que reciban `token_gestion`, validen anticipación (`RN07`), liberen el horario (`RN04`) o verifiquen disponibilidad del nuevo bloque antes de mover la cita.
- [ ] **5.5 Cancelar, reagendar y configurar horarios desde el panel (`RF09`, `RF11`, `RF12`)** *(Integrante C / B)*
  - Acciones administrativas sobre citas, edición de `horarios` y creación de `bloqueos` (feriados/vacaciones).

---

## 🔴 Nivel 6: Tiempo real, mensajería externa y tareas programadas (Lo más complejo)

Integrar servicios de terceros, manejo de fallos y procesos automáticos en segundo plano.

- [ ] **6.1 Panel en tiempo real con Supabase Realtime (`RF07`)** *(Integrante B)*
  - Suscribir el panel administrativo a cambios (`INSERT` / `UPDATE`) en la tabla `citas` (y `notificaciones`) para que la agenda se actualice sin recargar la página.
- [ ] **6.2 Envío de correo de confirmación (`RF04`)** *(Integrante D)*
  - Integrar **Resend** (o **Brevo**) en `src/lib/` para enviar el correo al confirmar una cita, incluyendo el enlace con `token_gestion`.
  - Manejar errores sin romper la reserva (`RNF08`) y registrar el resultado en `notificaciones`.
- [ ] **6.3 Integración de WhatsApp con Twilio (`RF05`)** *(Integrante D)*
  - Configurar cliente de Twilio en `src/lib/` y probar plantillas aprobadas en entorno sandbox/pruebas.
- [ ] **6.4 Endpoint y tarea programada de recordatorios (`/api/recordatorios`)** *(Integrante D)*
  - Validar cabecera con `CRON_SECRET` (`RNF05`).
  - Buscar citas `confirmada` próximas a **24 h** y **2 h**, filtrando clientes con `acepta_avisos = true` (`RN08`) y evitando duplicados con el índice único (`cita_id`, `tipo`, `canal`).
  - Respetar la regla `RN05` (si se agenda con menos de 24 h, solo enviar el recordatorio de 2 h) y `RN06` (no enviar si está cancelada).
  - Configurar el cron en Supabase (o Vercel Cron) para ejecutar la ruta cada pocos minutos.
- [ ] **6.5 Visualización de estado de envíos en el panel (`RF10`)** *(Integrantes B y D)*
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
