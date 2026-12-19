# 10 · Login, autogestión de cita y seguridad básica (Mock UI)

Documentación de lo implementado en el **Segmento C** (Nivel 3): pantallas con datos ficticios (*mock*), validaciones básicas, protección temporal de rutas administrativas y flujo cliente sin conexión a API ni Supabase Auth todavía.

> 📌 **Estado actual:** Simulación local en navegador (sin llamadas a `/api/*` ni autenticación real). En el **Nivel 5** se reemplazará la sesión simulada por **Supabase Auth**, verificación en servidor y políticas **RLS**.

---

## 1. Resumen de pantallas y rutas implementadas

| Módulo | Ruta | Archivo principal | Estado |
|---|---|---|---|
| **M05** Login administrador | `/admin/login` | `src/app/admin/login/page.tsx` | Mock UI + validación + sesión `localStorage` |
| Redirección heredada | `/login` | `src/app/login/page.tsx` | Redirige a `/admin/login` |
| Protección `/admin/*` | `/admin/*` | `src/app/admin/layout.tsx` | Guard cliente con `localStorage` |
| Entrada `/admin` | `/admin` | `src/app/admin/page.tsx` | Redirige a `/admin/panel` (tras validar sesión) |
| **M06** Marcador temporal | `/admin/panel` | `src/app/admin/panel/page.tsx` | Vista previa mock con botón *Cerrar sesión* |
| **M04** Gestión de cita | `/cita/[token]` | `src/app/(cliente)/cita/[token]/page.tsx` | Datos ficticios + modal cancelar + enlace a `/reservar` |

---

## 2. M05 · Login del administrador (`/admin/login`)

Implementado mediante el componente `LoginAdminForm` (`src/components/gestion/LoginAdminForm.tsx`):

- **Campos y accesibilidad:**
  - Correo electrónico (`type="email"`, `autoComplete="email"`) y contraseña (`type="password"` / `"text"` con botón **Mostrar / Ocultar**).
  - Indicador en tiempo real cuando **Bloq Mayús** está activado.
  - Selector de **Modo claro / Modo oscuro** persistido en `localStorage` (`tema`).
- **Validaciones básicas del formulario (`validarCampos`):**
  - Correo obligatorio y con formato válido (`^[^\s@]+@[^\s@]+\.[^\s@]+$`).
  - Contraseña obligatoria con un mínimo de **6 caracteres**.
  - Mensajes de error por campo asociados con `aria-invalid` y `aria-describedby`.
- **Simulación de inicio de sesión (mock):**
  - Credenciales de demostración: `admin@negocio.cl` / `admin123` (incluye botón *Autocompletar credenciales demo* para pruebas rápidas).
  - Al enviar credenciales válidas, espera una simulación de `600 ms`, guarda la sesión en `localStorage` (`guardarSesionAdmin`) y redirige con `router.replace("/admin/panel")`.
  - Si las credenciales no coinciden, muestra un mensaje de alerta (`role="alert"`), conserva el correo, limpia la contraseña y devuelve el foco al campo de clave.

---

## 3. Protección de ruta básica (`/admin/*`)

Implementada en `src/components/gestion/sesion-mock.ts`, `src/components/gestion/AdminAuthGuard.tsx` y `src/app/admin/layout.tsx`:

```mermaid
flowchart TD
    A[Usuario entra a /admin/*] --> B{¿Ruta es /admin/login?}
    B -- Sí --> C{¿Tiene sesión en localStorage?}
    C -- Sí --> D[Redirige a /admin/panel]
    C -- No --> E[Muestra formulario M05]
    B -- No --> F{¿Tiene sesión en localStorage?}
    F -- Sí --> G[Renderiza la ruta /admin/*]
    F -- No --> H[Redirige a /admin/login]
```

### Detalles técnicos

- **Almacenamiento temporal:** La sesión mock se guarda bajo la clave `sistema_atencion_admin_sesion` en `localStorage` con `{ correo, nombre, iniciadaEn }`.
- **Sincronización sin parpadeos ni errores de hidratación:** `useSesionAdmin` utiliza `useSyncExternalStore` (escuchando eventos `storage` y el evento local `sistema-atencion-sesion-cambio`) junto con una verificación de hidratación en cliente. Mientras se valida, se muestra una pantalla de espera en lugar de exponer contenido protegido.
- **Compatibilidad con `cacheComponents: true`:** `AdminLayout` envuelve `AdminAuthGuard` dentro de `<Suspense>` para cumplir con las reglas de prerenderizado de Next.js 16 cuando se usa `usePathname()`.
- **Cierre de sesión:** Disponible desde la vista temporal `/admin/panel` mediante `cerrarSesionAdmin()`, que elimina la clave de `localStorage` y redirige a `/admin/login`.

> ⚠️ **Importante:** Al ser una protección únicamente en cliente (`localStorage`), sirve para validar el flujo de navegación en el Nivel 3. No debe considerarse seguridad real en producción hasta implementar el Nivel 5.

---

## 4. M04 · Gestión de cita (`/cita/[token]`)

Implementado en `src/app/(cliente)/cita/[token]/page.tsx` y `src/components/gestion/GestionCitaClient.tsx`:

- **Datos ficticios mostrados:**
  - Nombre del cliente (`Ana Pérez`), fecha (`Lunes 21 de diciembre de 2026`), hora (`10:00 hrs`, duración `30 minutos`), código (`token` recibido por URL) y badge de estado (`Confirmada` o `Cita cancelada`).
- **Casos simulados por `token`:**
  - Cualquier token normal (ej. `/cita/demo-123`): muestra la cita ficticia en estado **Confirmada**.
  - `/cita/cancelada`: muestra una cita ficticia ya marcada como **Cita cancelada**.
  - `/cita/invalido` o `/cita/expirado`: muestra pantalla de error de enlace no válido con accesos a `/reservar` y `/`.
- **Flujo de cancelación (mock):**
  - El botón **Cancelar** abre un modal de confirmación accesible (`role="dialog"`, `aria-modal="true"`, cierre con tecla `Escape` o botón *Mantener cita*).
  - Al confirmar en *Sí, cancelar cita*, se actualiza el estado local a `cancelada`, se muestra el banner y badge **"Cita cancelada"**, y se deshabilita el botón de cancelar.
- **Flujo de reagendamiento:**
  - El botón **Reagendar** redirige mediante `<Link href="/reservar">` hacia la pantalla **M01** del Segmento A.

---

## 5. Archivos creados o modificados en esta tarea

- `src/components/gestion/sesion-mock.ts` *(nuevo)* — Manejo de sesión ficticia en `localStorage` y hook `useSesionAdmin`.
- `src/components/gestion/AdminAuthGuard.tsx` *(nuevo)* — Guardia cliente que protege `/admin/*`.
- `src/components/gestion/LoginAdminForm.tsx` *(nuevo)* — Formulario M05 con validaciones y simulación de login.
- `src/components/gestion/GestionCitaClient.tsx` *(nuevo)* — Vista M04 con datos ficticios, modal de cancelación y enlace a `/reservar`.
- `src/app/admin/layout.tsx` *(nuevo)* — Layout del segmento `/admin` con `<Suspense>` y `AdminAuthGuard`.
- `src/app/admin/login/page.tsx` *(nuevo)* — Página M05 (`/admin/login`).
- `src/app/admin/page.tsx` *(nuevo)* — Redirección de `/admin` hacia `/admin/panel`.
- `src/app/admin/panel/page.tsx` *(nuevo, placeholder temporal)* — Vista mínima de M06 para validar redirección y cierre de sesión antes de unir la rama del Integrante B.
- `src/app/(cliente)/cita/[token]/page.tsx` *(nuevo)* — Página M04 (`/cita/[token]`) preparada para `params` asíncrono y `<Suspense>`.
- `src/app/login/page.tsx` *(actualizado)* — Redirige `/login` a `/admin/login`.
- `docs/10-login-y-seguridad.md` *(actualizado)* — Documentación técnica del alcance realizado.

---

## 6. Verificación realizada

Se ejecutaron y aprobaron sin errores tras los cambios:

- `npx.cmd tsc --noEmit` — Sin errores de tipos en TypeScript.
- `npm.cmd run lint` — Sin errores ni advertencias de ESLint.
- `npm.cmd run build` — Compilación de producción en Next.js `16.5.1` (Turbopack) completada con éxito (`/` , `/admin`, `/admin/login`, `/admin/panel`, `/cita/[token]`, `/login`).

---

## 7. Próximos pasos (Nivel 5 · Seguridad real)

Cuando se conecte el backend real en el Nivel 5 (`5.1` a `5.4` de `TAREAS_INICIALES.md`):

1. Reemplazar `simularInicioSesion` en `LoginAdminForm.tsx` por `supabase.auth.signInWithPassword(...)`.
2. Reemplazar `AdminAuthGuard` basado en `localStorage` por verificación de sesión en servidor (`proxy.ts` / cookies HTTP-only de Supabase Auth) para proteger `/admin/*` y los endpoints `/api/admin/*`.
3. Conectar `/cita/[token]` a la API real para consultar la cita por `token_gestion`, validar plazo mínimo (`RN07`) y liberar el bloque horario (`RN04`) al cancelar.
4. Activar políticas **RLS** en Supabase según la matriz de `docs/05-modelo-datos.md`.
5. Al hacer merge con el Segmento B, reemplazar el marcador temporal `src/app/admin/panel/page.tsx` por la implementación definitiva de **M06**.
