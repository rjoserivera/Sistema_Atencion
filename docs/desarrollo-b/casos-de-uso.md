# Casos de uso · Desarrollo B

Trazabilidad de los casos de uso de [03 · Casos de uso](../03-casos-de-uso.md) que corresponden al panel administrativo (**M06**).

---

## 1. Cobertura en el Segmento B

| Caso de uso | Requisitos cubiertos | Estado en rama `fredyc/15-12-2026/panel-admin` |
|---|---|---|
| **CU06 · Ver citas en el panel** | `RF07`, `RF10`, `RNF01`, `RNF11` | UI completa con datos *mock* (`3.B1`–`3.B4`): resumen, listado responsivo, filtros y estado de avisos |
| **CU07 · Gestionar citas y horarios** | `RF09`, `RF11`, `RF12` | UI de acciones por cita (`Marcar atendida`, `Reagendar`, `Cancelar`) simuladas localmente (`3.B4`); persistencia servidor pendiente en Nivel 5 |

---

## 2. CU06 · Ver citas en el panel (desglose aplicado)

| Campo | Detalle |
|---|---|
| **Actor** | Administrador |
| **Precondición** | En Nivel 3, acceso directo con datos *mock*; en Nivel 5, sesión iniciada vía Supabase Auth (`CU05`) |
| **Flujo normal (`3.B1`–`3.B4`)** | 1. El administrador abre `/admin/panel`. 2. El sistema muestra el encabezado con fecha en zona horaria `America/Santiago` y el indicador de estado `En vivo`. 3. El sistema calcula y muestra las tarjetas de conteo del día, que también funcionan como filtros rápidos al hacer clic sobre ellas. 4. El sistema ordena cronológicamente y muestra las citas en tabla (escritorio) o tarjetas (celular). 5. El administrador puede filtrar por fecha, estado y nombre/teléfono. 6. El panel muestra el estado de cada aviso (`enviado`, `pendiente`, `fallido` y `detalle_error`). |
| **Alternativos** | A1. Pérdida de conexión en tiempo real (`enVivo = false`): el indicador cambia a `Sin conexión` (se conectará a Supabase Realtime en `6.1`). A2. Sin consentimiento (`acepta_avisos = false`): se indica *Sin consentimiento de avisos* (`RN08`). |

---

## 3. CU07 · Gestionar citas desde el panel (simulación Nivel 3)

| Campo | Detalle |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Cita en estado `confirmada` |
| **Flujo normal** | 1. **Marcar atendida:** actualiza el estado a `atendida` en memoria y recalcula tarjetas. 2. **Cancelar:** solicita confirmación en `CancelAppointmentModal`, cambia el estado a `cancelada` y libera el bloque. 3. **Reagendar:** abre `RescheduleAppointmentModal`, bloquea horarios ya ocupados por citas activas y actualiza el rango UTC (`inicio` / `fin`) en memoria. |
| **Pendiente Nivel 5** | Conectar mutaciones reales a los endpoints protegidos de servidor y añadir gestión de `horarios` y `bloqueos` (`RF11`, `RF12`). |
