# Desarrollo C · Autenticación, gestión de citas y panel administrativo

Bitácora de la funcionalidad **C**: el cliente gestiona su cita por token (cancelar o reagendar) y el administrador accede al panel con autenticación real. Cubre los requisitos **RF06**, **RF07**, **RF08**, **RF09**, **RF11** y **RF12**, y las pantallas **M04** y **M06** (acciones del panel, compartida con B).

| Documento | Contenido |
|---|---|
| [README](README.md) | Esta página: bitácora semanal y próximos pasos |
| [Mockups](mockups.md) | M04 y M06 tal como quedaron, con sus estados y flujos |
| [Casos de uso](casos-de-uso.md) | Diagrama y especificación de CU03, CU04, CU05, CU06 y CU07 |
| [Diagramas UML](diagramas.md) | Componentes, clases, estados y secuencia |

> Documentos generales del proyecto: [02 · Requisitos](../02-requisitos.md), [03 · Casos de uso](../03-casos-de-uso.md), [04 · Diagramas de flujo](../04-diagrama-de-flujo.md), [07 · Mockups](../07-mockups.md) y [Tareas iniciales](../../TAREAS_INICIALES.md).

---

## Bitácora semanal

| Semana | Período | Etapa | Estado |
|---|---|---|---|
| 1 | 13–18 dic 2026 | Etapa 1 · Pantallas con datos ficticios | ✅ Completada |
| 2 | 21–25 dic 2026 | Etapa 2 · Auth real, API por token y endpoints admin | ✅ Completada |
| 3 | 28 dic–1 ene 2027 | Integración con otros integrantes + pulido | ⏳ Pendiente |
| 4 | 5–9 ene 2027 | Integración final y pruebas de flujo completo | ⏳ Pendiente |

> Las fechas de las semanas 3–4 son tentativas. Se ajustan al ritmo real del equipo.

---

## 1. Etapa 1 · Pantallas con datos ficticios ✅

| Campo | Detalle |
|---|---|
| Rama | `cristianm/2026-12-13/reserva-pantallas` (creada desde `main`) |
| Tareas | 3.C1, 3.C2 de [TAREAS_INICIALES.md](../../TAREAS_INICIALES.md) |
| Rutas | `/cita/[token]` (M04), `/admin/login` (M05), `/admin/panel` (M06) |
| Estado | Pantallas terminadas con datos ficticios |

### 1.1 Qué se construyó

- [x] **M04 · Gestión de cita por token**
  - El cliente abre el enlace `/cita/[token_gestion]` que recibió por correo.
  - Se muestra el resumen de la cita (nombre, fecha, hora, estado).
  - Botón **Cancelar**: abre confirmación modal y ejecuta la cancelación.
  - Botón **Reagendar**: abre selector de nueva fecha y hora (misma interfaz que M01).
  - Respeta RN07: solo permite actuar si faltan más de 2 h para la cita.
  - Muestra mensaje de éxito o error al finalizar la acción.
- [x] **M05 · Login admin**
  - Formulario de correo y contraseña.
  - Validación básica de campos vacíos.
  - Redirección a `/admin/panel` al iniciar sesión.
- [x] **M06 · Panel de citas (vista y acciones)**
  - Tabla de citas del día con fecha, cliente, teléfono, estado y avisos.
  - Resumen del día: total, confirmadas, atendidas, canceladas.
  - Filtros: fecha (hoy, mañana, todas, personalizada), estado y búsqueda por nombre/teléfono.
  - Acciones por cita: **Marcar atendida**, **Reagendar** y **Cancelar**.
  - Modal de confirmación para cancelar y reagendar.
  - Sin restricción de 2 h (el admin puede actuar en cualquier momento).

### 1.2 Archivos

| Archivo | Qué hace |
|---|---|
| `src/app/(cliente)/cita/[token]/page.tsx` | Página `/cita/[token]` |
| `src/components/gestion/GestionCitaClient.tsx` | M04 completa (resumen + acciones) |
| `src/app/admin/login/page.tsx` | Página `/admin/login` |
| `src/components/gestion/LoginAdminForm.tsx` | M05 formulario de login |
| `src/components/gestion/AdminAuthGuard.tsx` | Guarda que verifica sesión admin en cliente |
| `src/app/admin/panel/page.tsx` | Página `/admin/panel` |
| `src/components/admin/AdminPanelClient.tsx` | M06 completa (tabla + filtros + acciones) |
| `src/components/admin/mockData.ts` | Tipos y datos ficticios del panel |

---

## 2. Etapa 2 · Auth real y API ✅

**Semana:** 21–25 dic 2026 · Rama: `cristianm/21-12-2026/autenticacion-gestion`

### 2.1 Qué se construyó

#### 5.2 · Autenticación real con Supabase Auth

- [x] **`src/lib/supabase/server.ts`** — cliente SSR con cookies para Server Components y middleware.
- [x] **`src/lib/supabase/admin.ts`** — cliente con service role key para operaciones sin RLS.
- [x] **`src/lib/supabase/auth-admin.ts`** — helper `verificarAdminAuth()`: verifica la sesión activa antes de cada endpoint de admin. Devuelve `{ user }` o `{ error: NextResponse 401 }`.
- [x] **`src/middleware.ts`** — protege `/admin/*` server-side: si no hay sesión redirige a `/admin/login`. Las rutas `/admin/login` y `/api/*` quedan libres.
- [x] **`src/components/gestion/LoginAdminForm.tsx`** — reemplaza el `localStorage` mock por `signInWithPassword()` real de Supabase Auth.
- [x] **`src/components/gestion/AdminAuthGuard.tsx`** — reemplaza el mock por `getUser()` + `onAuthStateChange()` real.

#### 5.4 · Endpoints de gestión de citas por token (M04)

- [x] **`GET /api/citas/[token]`** — devuelve la cita con datos del cliente. Busca por `token_gestion`. Responde `404` si no existe, `200` con cita y cliente.
- [x] **`DELETE /api/citas/[token]`** — cancela la cita. Aplica RN07: si faltan menos de 2 h responde `409` con `{ error: 'RN07', mensaje: '...' }`. Solo cancela citas en estado `confirmada`.
- [x] **`PATCH /api/citas/[token]`** — reagenda la cita. Aplica RN07. Valida que la nueva hora esté disponible. Captura `23505` (hora ocupada) → `409 hora ocupada`.
- [x] **`src/components/gestion/GestionCitaClient.tsx`** — reemplaza los datos ficticios por llamadas a los endpoints reales.

#### 5.5 · Endpoints de acciones del panel admin (compartido con B)

- [x] **`PATCH /api/admin/citas/[id]`** — acción sobre una cita: `cancelar`, `atendida` o `reagendar`. Sin restricción RN07 (admin actúa en cualquier momento). Para reagendar usa `aInstanteUTC` para conversión UTC con horario de verano. Captura `23505` → `409 hora ocupada`.
- [x] **`GET /api/admin/horarios`** — lista todos los horarios de atención (requiere sesión admin).
- [x] **`PUT /api/admin/horarios`** — actualiza el horario de un día: `dia_semana` (0–6), `hora_apertura`, `hora_cierre`, `duracion_minutos`. Valida que apertura < cierre y formato `HH:MM`.
- [x] **`GET /api/admin/bloqueos`** — lista las fechas bloqueadas (requiere sesión admin).
- [x] **`POST /api/admin/bloqueos`** — agrega una fecha bloqueada: `fecha` y `motivo` opcional. Captura `23505` → `409 fecha ya bloqueada`.
- [x] **`DELETE /api/admin/bloqueos/[fecha]`** — elimina un bloqueo por fecha. Responde `404` si no existe.
- [x] **`src/components/admin/AdminPanelClient.tsx`** — conecta los handlers de acciones a los endpoints reales (`PATCH /api/admin/citas/[id]`). Muestra aviso de éxito o error.
- [x] **`src/app/admin/panel/page.tsx`** — reemplaza `CITAS_MOCK` por carga real desde Supabase: consulta `citas` con join a `clientes` y `notificaciones`, devuelve array `CitaPanelItem[]`.

### 2.2 Archivos nuevos o modificados en Etapa 2

| Archivo | Cambio |
|---|---|
| `src/lib/supabase/server.ts` | Nuevo: cliente SSR con cookies |
| `src/lib/supabase/auth-admin.ts` | Nuevo: helper de autenticación admin |
| `src/middleware.ts` | Nuevo: protección de rutas `/admin/*` |
| `src/app/api/citas/[token]/route.ts` | Nuevo: GET / DELETE / PATCH por token |
| `src/app/api/admin/citas/[id]/route.ts` | Nuevo: PATCH acción admin sobre cita |
| `src/app/api/admin/horarios/route.ts` | Nuevo: GET + PUT horarios |
| `src/app/api/admin/bloqueos/route.ts` | Nuevo: GET + POST bloqueos |
| `src/app/api/admin/bloqueos/[fecha]/route.ts` | Nuevo: DELETE bloqueo por fecha |
| `src/components/gestion/LoginAdminForm.tsx` | Modif.: auth real con Supabase |
| `src/components/gestion/AdminAuthGuard.tsx` | Modif.: getUser() + onAuthStateChange() |
| `src/components/gestion/GestionCitaClient.tsx` | Modif.: llamadas a API real |
| `src/components/admin/AdminPanelClient.tsx` | Modif.: handlers conectados a API |
| `src/app/admin/panel/page.tsx` | Modif.: carga datos reales desde Supabase |

### 2.3 Decisiones técnicas

| Decisión | Por qué |
|---|---|
| `createSupabaseServerClient()` con cookies en middleware | Permite leer la sesión server-side sin exponer el service role key al cliente |
| `createAdminSupabaseClient()` con service role en endpoints admin | Bypasa RLS para operaciones que el admin puede hacer sobre cualquier fila |
| `verificarAdminAuth()` como helper centralizado | Evita repetir la lógica de verificación de sesión en cada endpoint admin |
| Captura de error `23505` en PATCH y POST | El índice único `citas_inicio_activa` garantiza integridad: se traduce a `409 hora ocupada` sin exponer el error de base de datos |
| Sin restricción RN07 en endpoints admin | El admin puede cancelar/reagendar sin restricción de tiempo; RN07 solo aplica al cliente |
| Join `citas → clientes → notificaciones` en Server Component | Evita múltiples roundtrips al cliente; el service role ve todos los datos sin RLS |

### 2.4 Cómo se verificó

- `npx tsc --noEmit` sin errores.
- `/admin/panel` sin sesión → redirige a `/admin/login` (middleware).
- Login con credenciales incorrectas → "Correo o contraseña incorrectos."
- Login con `admin@negocio.cl` (contraseña gestionada en Supabase Auth, no se incluye en el repositorio) → accede al panel.
- `/cita/token-invalido-123` → "No encontramos esta cita" (404).
- Token válido carga datos reales de Supabase.
- Cancelar cita futura desde M04 → estado cambia en DB y la UI confirma.
- Panel carga citas reales con IDs de Supabase.
- Cancelar desde panel → estado cambia en DB, contadores del resumen se actualizan.

---

## 3. Próximos pasos

### 3.1 Semana 3 · 28 dic–1 ene 2027 · Integración con el equipo

#### Con A (enlace de gestión en M03)

- [ ] A necesita mostrar el enlace `/cita/[token_gestion]` en M03 ahora que C confirmó el formato de ruta. El `token_gestion` ya está disponible desde `POST /api/citas`.

#### Con B (panel en tiempo real)

- [ ] B puede conectar los modales de acciones del panel a los endpoints `/api/admin/citas/[id]` que están listos.
- [ ] Verificar la suscripción Realtime de B con citas que llegan de `POST /api/citas` (A).

#### Con D (notificaciones)

- [ ] Al cancelar o reagendar por M04, coordinar si D cancela/reprograma los avisos pendientes.
- [ ] Al reagendar, el aviso de 24 h y 2 h deben actualizarse con la nueva hora.

### 3.2 Puntos por confirmar con el equipo

| Tema | Pregunta | Estado actual |
|---|---|---|
| Reagendar → notificaciones | ¿Se cancelan los recordatorios existentes y se crean nuevos? | Sin implementar (depende de D) |
| Cancel por admin | ¿Se avisa al cliente cuando el admin cancela? | Sin implementar |
| Horario de atención del admin | ¿Hay UI para editar horarios y bloqueos? | Endpoints listos, UI pendiente (B/C) |
| `lang="es"` en layout | Los lectores de pantalla leen en inglés | Archivo compartido: avisar al equipo |

### 3.3 Antes de unir al release

- [ ] Push de la rama `cristianm/21-12-2026/autenticacion-gestion`.
- [ ] Pull request y revisión de otro integrante (RNF12).
- [ ] Traer los últimos cambios del release y resolver conflictos.
- [ ] Prueba del flujo completo: reservar (A) → recibir correo (D) → cancelar/reagendar (C) → ver en panel (B).
