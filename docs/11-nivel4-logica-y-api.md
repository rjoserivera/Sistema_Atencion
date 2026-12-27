# 11 · Nivel 4: Lógica de negocio, zona horaria y API

Documentación técnica de la implementación y correcciones realizadas para las tareas **4.1 a 4.4** (Nivel 4) sobre la rama `Matiasz/26-12-2026/nivel4-logica-api` (a partir de `Release/18-12-2026`), conectando el flujo de reserva con **Supabase PostgreSQL** y haciendo cumplir las reglas de negocio **`RN01`–`RN08`**, **`RF03`**, **`RNF07`** y **`RNF11`**.

---

## 1. Resumen de tareas cubiertas

| Tarea | Alcance | Archivos principales |
|---|---|---|
| **4.1** Utilidades de fechas y zona horaria (`America/Santiago`) | Conversión bidireccional `America/Santiago` ↔ UTC (incluyendo horario de verano/invierno), rango diario exacto en Santiago y validación calendario | `src/lib/fechas.ts`, `src/components/reserva/fechas.ts` |
| **4.2** `GET /api/disponibilidad` | Lectura de `horarios`, `bloqueos` y `citas` activas (`estado <> 'cancelada'`), bloques de 30 min (`RN01`), exclusión de días/horas pasadas (`RN02`) y anticipación mínima de 2 h (`RN03`) | `src/app/api/disponibilidad/route.ts` |
| **4.3** `POST /api/citas` | Validación compartida de nombre, teléfono internacional, correo, consentimiento (`RN08`), horario/bloqueos y creación/reutilización de cliente en PostgreSQL | `src/app/api/citas/route.ts`, `src/lib/validaciones.ts`, `src/components/reserva/FormularioDatos.tsx` |
| **4.4** Protección anti doble reserva | Índice único parcial `citas_inicio_activa` en PostgreSQL y captura del código `23505` devolviendo HTTP `409` con `"Ese horario acaba de ser reservado"` | `supabase/migrations/20261213000001_initial_schema.sql`, `src/app/api/citas/route.ts` |

---

## 2. Detalle de cambios por componente

### 2.1 `src/lib/fechas.ts` y `src/components/reserva/fechas.ts` (Tarea 4.1)

Se centralizaron las utilidades de fecha y zona horaria en `src/lib/fechas.ts` para evitar duplicación entre la interfaz cliente y los Route Handlers del servidor, manteniendo `src/components/reserva/fechas.ts` como re-exportación compatible:

- **`ZONA_HORARIA = 'America/Santiago'`**.
- **`aInstanteUTC(fecha, hora)`:** convierte fecha (`"AAAA-MM-DD"`) y hora (`"HH:MM"`) locales de Chile a un instante `Date` en UTC, compensando automáticamente los cambios de horario (`UTC-4` invierno / `UTC-3` verano).
- **`rangoDiaSantiagoUTC(fecha)`:** calcula el rango `[inicioUTC, finUTC)` desde las `00:00` de `fecha` hasta las `00:00` del día siguiente en `America/Santiago` (en verano corresponde a `03:00Z`–`03:00Z`).
- **`ahoraEnSantiago()` / `formatearFechaSantiago()` / `formatearHoraSantiago()`:** lectura y formato consistente en `America/Santiago` vía `Intl.DateTimeFormat`.
- **`esFechaValidaISO(fecha)` y `esHoraValida(hora)`:** validan formato y existencia real en el calendario (por ejemplo, rechazan `2026-02-30` o `24:00`).
- **`diaSemana(fecha)`:** calculado con `Date.UTC` para no depender de la zona horaria del servidor.

### 2.2 `GET /api/disponibilidad` (Tarea 4.2)

Archivo: `src/app/api/disponibilidad/route.ts`

1. Valida `fecha` con `esFechaValidaISO` (`400 { error: "fecha inválida" }`).
2. Consulta `horarios` para `diaSemana(fecha)` (`404 { error: "sin horario" }` si no hay atención ese día).
3. Consulta `bloqueos` para `fecha` (`409 { error: "día bloqueado", motivo }` si es feriado o día bloqueado).
4. **Corrección clave (`RNF11`):** reemplaza la consulta de medianoche UTC (`T00:00:00+00:00`..`T23:59:59+00:00`) por `rangoDiaSantiagoUTC(fecha)` y verifica traslape real de intervalos `[inicio, fin)` contra citas con `estado <> 'cancelada'`.
5. **Corrección clave (`RN02` y `RN03`):**
   - Si `fecha < hoy` (en `America/Santiago`), marca todos los bloques como `ocupado`.
   - Si `fecha === hoy`, marca como `ocupado` los bloques anteriores a `minutosAhora + 120` min.
6. Genera los bloques con paso `horario.duracion_minutos` (`30` min por defecto, `RN01`) asegurando `m + duracion <= cierre`.

### 2.3 `src/lib/validaciones.ts` y `POST /api/citas` (Tarea 4.3)

Archivos: `src/lib/validaciones.ts`, `src/app/api/citas/route.ts` y `src/components/reserva/FormularioDatos.tsx`

- **Validación compartida (`src/lib/validaciones.ts`):**
  - `validarNombreCliente`: obligatorio, entre `2` y `100` caracteres.
  - `normalizarTelefonoInternacional` / `validarTelefonoCliente`: acepta tanto los `8` dígitos móviles de Chile ingresados en M02 (`"12345678"` → `"+56912345678"`) como teléfonos en formato internacional E.164 (`"+56 9 1234 5678"` → `"+56912345678"`, `"+5491123456789"`).
  - `validarCorreoCliente`: formato válido y normalización a minúsculas.
  - `aceptaAvisos`: validado como booleano (`RN08`).
- **Validación de negocio en servidor (`POST /api/citas`):**
  - Verifica que el día exista en `horarios`, que `hora` coincida exactamente con un bloque válido entre apertura y cierre (`RN01`), y que la fecha no esté en `bloqueos` (`409`).
  - Convierte a UTC con `aInstanteUTC(fecha, hora)` y verifica que no sea pasada ni esté bajo la anticipación mínima de `120` min (`RN02` / `RN03`).
- **Gestión de cliente:**
  - Busca por `telefono` normalizado; si existe, actualiza `nombre`, `correo` (en minúsculas) y `acepta_avisos`.
  - Si no existe, inserta un nuevo cliente y contempla el posible choque `23505` concurrente sobre `clientes.telefono` releyendo la fila creada.
- **Feedback y conexión en pantallas M01–M03:**
  - `useDisponibilidad.ts` y `SelectorFechaHora.tsx`: muestran el motivo cuando `GET /api/disponibilidad` devuelve día bloqueado (`409`) o sin horario (`404`), así como aviso en caso de fallo de red.
  - `FormularioDatos.tsx` (M02): consume directamente `validarNombreCliente`, `validarCorreoCliente` y `normalizarTelefonoInternacional` desde `src/lib/validaciones.ts`, y muestra mensajes `400`/`500` devueltos por `POST /api/citas` (manteniendo la vuelta a M01 en `409`).
  - `Confirmacion.tsx` (M03): convierte `cita.inicio` y `cita.fin` (almacenados en UTC en PostgreSQL) a `America/Santiago` mediante `formatearFechaSantiago` y `formatearHoraSantiago` (`RNF11`), y enlaza a `/cita/[token_gestion]` cuando `cita.token_gestion` está presente.

### 2.4 Protección anti doble reserva (Tarea 4.4)

```mermaid
sequenceDiagram
    participant C1 as Cliente 1
    participant C2 as Cliente 2
    participant API as POST /api/citas
    participant DB as PostgreSQL (citas_inicio_activa)

    par Dos reservas simultáneas al mismo bloque
        C1->>API: POST /api/citas (2027-02-03 09:00)
        C2->>API: POST /api/citas (2027-02-03 09:00)
    end
    API->>DB: INSERT INTO citas (inicio = 12:00Z, estado = 'confirmada')
    DB-->>API: 1ª fila insertada + token_gestion
    API-->>C1: 201 Created
    API->>DB: INSERT INTO citas (inicio = 12:00Z, estado = 'confirmada')
    DB-->>API: Error 23505 (citas_inicio_activa)
    API-->>C2: 409 Conflict {"error": "Ese horario acaba de ser reservado"}
```

- **Índice en base de datos:** definido en `supabase/migrations/20261213000001_initial_schema.sql`:
  ```sql
  create unique index if not exists citas_inicio_activa
    on public.citas (inicio)
    where estado <> 'cancelada';
  ```
- **Manejo en API (`src/app/api/citas/route.ts`):** captura `code === '23505'` o mención a `citas_inicio_activa` y responde HTTP `409` con `{ error: "Ese horario acaba de ser reservado" }`.

---

## 3. Archivos creados y modificados

- `src/lib/fechas.ts` *(nuevo)* — Utilidades centralizadas de fechas y zona horaria `America/Santiago`.
- `src/lib/validaciones.ts` *(nuevo)* — Validaciones compartidas de nombre, teléfono internacional y correo.
- `src/components/reserva/fechas.ts` *(modificado)* — Re-exporta `@/lib/fechas`.
- `src/app/api/disponibilidad/route.ts` *(modificado)* — Rango diario en Santiago, exclusión de fechas pasadas y traslape de bloques.
- `src/app/api/citas/route.ts` *(modificado)* — Validación de `horarios`/`bloqueos`, teléfono internacional, normalización de cliente y mensaje `409` `"Ese horario acaba de ser reservado"`.
- `src/components/reserva/useDisponibilidad.ts` y `src/components/reserva/SelectorFechaHora.tsx` *(modificados)* — Captura de `motivo` y estados de día bloqueado / error de red en M01.
- `src/components/reserva/FormularioDatos.tsx` *(modificado)* — Uso de `src/lib/validaciones.ts` y despliegue de errores `400`/`500` devueltos por `POST /api/citas`.
- `src/components/reserva/Confirmacion.tsx` *(modificado)* — Conversión UTC → `America/Santiago` de `cita.inicio`/`cita.fin` y enlace a `/cita/[token_gestion]`.
- `src/components/reserva/FlujoReserva.tsx` *(modificado)* — Actualización de comentario de flujo conectado a API.
- `TAREAS_INICIALES.md` *(actualizado)* — Tareas `4.1`–`4.4` marcadas como completadas (`[x]`).
- `docs/11-nivel4-logica-y-api.md` *(nuevo)* — Documentación del Nivel 4.
- `docs/desarrollo-a/README.md` y `docs/08-plan-de-trabajo.md` *(actualizados)* — Registro de las correcciones y estado del Nivel 4.

---

## 4. Verificación y pruebas realizadas

1. **Verificación estática y compilación:**
   - `npx.cmd tsc --noEmit` → `0` errores.
   - `npm.cmd run lint` → `0` errores y `0` advertencias.
   - `npm.cmd run build` → compilación exitosa (`12/12` rutas en Next.js `16.5.1`).
2. **Pruebas de integridad con simulador en memoria (`7/7`):**
   - Verificó conversión `America/Santiago` (invierno/verano/nocturno), rechazo de fechas pasadas y feriados, validación de datos, normalización internacional, carrera simultánea `201`/`409` y liberación tras cancelar.
3. **Pruebas reales end-to-end contra Supabase Cloud (`8/8`):**
   - Ejecutadas con `.env.local` sobre servidor real `next start` (limpiando los registros de prueba al finalizar):
     - Páginas `/`, `/reservar`, `/admin/login`, `/cita/demo-123` → HTTP `200`.
     - Tablas `horarios` (`5` días) y `bloqueos` (`10` registros) verificadas.
     - `GET /api/disponibilidad` en fecha inválida (`400`), domingo (`404`), feriado (`409`), fecha pasada (`200` con todos `ocupado`) y día actual (`404` en sábado).
     - `POST /api/citas` real creando cita en UTC (`2027-02-03T12:00:00+00:00`), reutilizando cliente por `+56 9 0000 8801`, rechazando doble reserva simultánea con `409` `"Ese horario acaba de ser reservado"` y liberando el bloque al marcar la cita como `cancelada`.
