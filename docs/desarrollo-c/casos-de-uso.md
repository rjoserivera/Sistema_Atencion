# Desarrollo C · Casos de uso

Detalle de los casos de uso de la funcionalidad **C**: **CU03 Cancelar cita**, **CU04 Reagendar cita**, **CU05 Iniciar sesión (admin)**, **CU07 Gestionar configuración**. Amplía [03 · Casos de uso](../03-casos-de-uso.md) con lo que se construyó en Etapa 1 y Etapa 2.

## 1. Diagrama de casos de uso

```mermaid
flowchart LR
    Cliente([👤 Cliente])
    Admin([🔑 Administrador])

    subgraph C[Funcionalidad C · Gestión y admin]
        CU03[CU03 Cancelar cita\npor token]
        CU04[CU04 Reagendar cita\npor token]
        CU05[CU05 Iniciar sesión]
        CU07[CU07 Gestionar configuración\nhorarios y bloqueos]
        V1[Verificar token\ny estado de cita]
        V2[Verificar RN07\n2 h de anticipación]
        V3[Verificar sesión\nadmin activa]
    end

    CU08[CU08 Enviar avisos · D]
    CU06P[CU06 Panel de citas · B]

    Cliente --> CU03
    Cliente --> CU04
    Admin --> CU05
    Admin --> CU07
    CU05 -. habilita .-> CU06P
    CU05 -. habilita .-> CU07
    CU03 -. include .-> V1
    CU03 -. include .-> V2
    CU04 -. include .-> V1
    CU04 -. include .-> V2
    CU07 -. include .-> V3
    CU03 -. dispara .-> CU08
    CU04 -. dispara .-> CU08
```

| Relación | Significado |
|---|---|
| `include` | Siempre se ejecuta como parte del caso de uso |
| `habilita` | El login abre el acceso a otras funcionalidades del admin |
| `dispara` | Se invoca al completar la acción, si el cliente aceptó avisos |

---

## 2. CU03 · Cancelar cita por token

| Campo | Valor |
|---|---|
| Actor principal | Cliente |
| Precondición | El cliente tiene el enlace `/cita/[token_gestion]`; la cita está en estado `confirmada`; faltan más de 2 h (RN07) |
| Postcondición | La cita queda en estado `cancelada`; el bloque queda libre; los recordatorios pendientes se anulan |
| Flujo normal | 1. Abre el enlace. 2. Verifica que el token exista y la cita sea cancelable. 3. Pulsa **Cancelar**. 4. Confirma en el modal. 5. `DELETE /api/citas/[token]` cambia el estado a `cancelada`. 6. Se muestra confirmación. |
| Flujo alternativo A1 | Token inválido o ya cancelada/atendida → 404 / 409, se muestra mensaje de error |
| Flujo alternativo A2 | Faltan menos de 2 h → 409 con código `RN07`; el botón **Cancelar** se muestra deshabilitado |
| Ruta | `/cita/[token_gestion]` |
| Endpoint | `DELETE /api/citas/[token]` |

---

## 3. CU04 · Reagendar cita por token

| Campo | Valor |
|---|---|
| Actor principal | Cliente |
| Precondición | Igual que CU03 |
| Postcondición | La cita tiene nueva `inicio`/`fin`; el bloque anterior queda libre; se reprograman recordatorios |
| Flujo normal | 1. Abre el enlace. 2. Pulsa **Reagendar**. 3. Elige nueva fecha y hora. 4. `PATCH /api/citas/[token]` valida disponibilidad y actualiza. 5. Se muestra confirmación. |
| Flujo alternativo A1 | Nueva hora ya ocupada → 409 `hora ocupada`; el sistema pide elegir otra |
| Flujo alternativo A2 | RN07: faltan menos de 2 h → 409 con código `RN07` |
| Ruta | `/cita/[token_gestion]` |
| Endpoint | `PATCH /api/citas/[token]` con `{ fecha, hora }` |

---

## 4. CU05 · Iniciar sesión (admin)

| Campo | Valor |
|---|---|
| Actor principal | Administrador |
| Precondición | El usuario `admin@negocio.cl` existe en Supabase Auth |
| Postcondición | Sesión activa con cookie segura; el middleware permite el acceso a `/admin/*` |
| Flujo normal | 1. Accede a `/admin/login`. 2. Ingresa correo y contraseña. 3. `signInWithPassword()` de Supabase Auth. 4. Cookie de sesión establecida. 5. Redirige a `/admin/panel`. |
| Flujo alternativo A1 | Credenciales incorrectas → "Correo o contraseña incorrectos." sin revelar cuál falló |
| Flujo alternativo A2 | Acceso directo a `/admin/*` sin sesión → middleware redirige a `/admin/login` |
| Ruta | `/admin/login` |

---

## 5. CU07 · Gestionar configuración (horarios y bloqueos)

| Campo | Valor |
|---|---|
| Actor principal | Administrador |
| Precondición | Sesión admin activa (`verificarAdminAuth()` retorna usuario) |
| Postcondición | Horario o bloqueo actualizado en la base de datos |
| Flujo normal (horario) | 1. `GET /api/admin/horarios` lista días. 2. `PUT /api/admin/horarios` actualiza `hora_apertura`, `hora_cierre`, `duracion_minutos` de un día. |
| Flujo normal (bloqueo) | 1. `GET /api/admin/bloqueos` lista fechas. 2. `POST /api/admin/bloqueos` agrega fecha con motivo. 3. `DELETE /api/admin/bloqueos/[fecha]` elimina. |
| Flujo alternativo A1 | Fecha ya bloqueada → 409 `fecha ya bloqueada` |
| Flujo alternativo A2 | Formato de hora inválido → 400 con detalle del campo |
| Endpoints | `GET/PUT /api/admin/horarios`, `GET/POST /api/admin/bloqueos`, `DELETE /api/admin/bloqueos/[fecha]` |
