# Desarrollo B · Panel del administrador

Bitácora de la funcionalidad **B**: panel administrativo para visualizar las citas del día, filtrar/buscar clientes, gestionar estados y revisar el estado de las notificaciones. Cubre los requisitos **RF07** y **RF10** (y posteriormente **RF09**, **RF11**, **RF12**), junto con la pantalla **M06**.

| Documento | Contenido |
|---|---|
| [README](README.md) | Bitácora de avance, archivos creados, decisiones técnicas y próximos pasos |
| [Mockups](mockups.md) | Diseño de M06 en computador y celular, tarjetas de resumen y estados visuales |
| [Casos de uso](casos-de-uso.md) | Especificación de CU06 y CU07 aplicada al panel administrativo |
| [Diagramas](diagramas.md) | Arquitectura de componentes, estados de cita/aviso y flujo del panel |
| [Conexión portada](conexion-portada.md) | Endpoint `GET /api/resumen-publico` y conexión de `LivePanel` con Supabase (`RNF03`) |

> Documentos generales del proyecto: [02 · Requisitos](../02-requisitos.md), [03 · Casos de uso](../03-casos-de-uso.md), [05 · Modelo de datos](../05-modelo-datos.md), [06 · Arquitectura](../06-arquitectura.md), [07 · Mockups](../07-mockups.md), [09 · Guía de ramas](../09-guia-de-ramas.md) y [Tareas iniciales](../../TAREAS_INICIALES.md).

---

## 1. Etapa 1 · Pantallas estáticas y diseño UI con datos ficticios (Nivel 3)

| Campo | Detalle |
|---|---|
| Rama | `fredyc/15-12-2026/panel-admin` (creada desde `main`) |
| Tareas | `3.B1` a `3.B4` de [TAREAS_INICIALES.md](../../TAREAS_INICIALES.md) |
| Ruta | `/admin/panel` (`src/app/admin/panel/page.tsx`) |
| Carpeta de componentes | `src/components/admin/` |
| Estado actual | Etapa 1 completa (`3.B1`–`3.B4` terminadas con datos ficticios). Lista para revisión (RNF12) |

### 1.1 Registro de avance por tarea

- [x] **3.B1 · Layout del panel administrativo y resumen del día**
  - **Archivos creados:**
    - `src/app/admin/panel/page.tsx`: página Server Component para `/admin/panel` con metadatos propios y estructura responsiva.
    - `src/components/admin/AdminHeader.tsx`: encabezado con título *Panel de citas*, etiqueta de zona horaria (`America/Santiago`), fecha de referencia, indicador visual `En vivo` (`role="status"`) y botón `Salir` (deshabilitado visualmente hasta conectar Supabase Auth en Nivel 5).
    - `src/components/admin/DailySummaryCards.tsx`: grilla responsiva (`grid-cols-2 lg:grid-cols-4`) con tarjetas interactivas (`<button type="button">` + `aria-pressed`) de conteo del día (**Citas de hoy** / **de mañana** / **del día**, **Confirmadas**, **Atendidas**, **Canceladas**) sincronizadas como filtro rápido con la lista de abajo.
    - `src/components/admin/mockData.ts`: set de citas ficticias tipadas con `Cita`, `Cliente`, `EstadoCita` y `Notificacion` desde `src/types/index.ts`, más la función pura `calcularResumenDelDia` usando conversión de fecha a `America/Santiago` (`obtenerFechaChileISO`).
  - **Reglas anti-choques cumplidas:** no se editaron `src/types/index.ts`, `src/app/layout.tsx`, `src/app/globals.css` ni `supabase/migrations/`.
  - **Compatibilidad Next.js 16 (`cacheComponents: true`):** las métricas iniciales se calculan sobre una fecha de referencia fija (`FECHA_PANEL_MOCK = '2026-12-16'`) sin usar `new Date()` no cacheado dentro del Server Component.
- [x] **3.B2 · Tabla/lista responsiva de citas (computador tabla, celular tarjetas)**
  - **Archivos creados/actualizados:**
    - `src/components/admin/CitaStatusBadge.tsx`: badge de estado reutilizable mapeado por diccionario (`confirmada`, `atendida`, `cancelada`).
    - `src/components/admin/AppointmentsList.tsx`: vista responsiva que muestra tabla (`hidden md:block`) en escritorio y tarjetas apiladas (`md:hidden`) en celular, además de estado vacío si no hay citas.
    - `src/components/admin/mockData.ts`: formateadores horarios en `America/Santiago` (`formatearHoraChile`, `formatearRangoHoraChile`, `formatearFechaCortaChile`) y selector ordenado cronológicamente (`obtenerCitasDelDia`).
    - `src/app/admin/panel/page.tsx`: integra `AppointmentsList` con las citas del día ordenadas cronológicamente.
- [x] **3.B3 · Filtros por fecha, estado y buscador por nombre/teléfono**
  - **Archivos creados/actualizados:**
    - `src/components/admin/AppointmentsFilters.tsx`: barra de filtros responsiva con selector de fecha (`Hoy`, `Mañana`, `Todas las fechas`, `Elegir fecha…` con selector `<input type="date">`), selector de estado (`todas`, `confirmada`, `atendida`, `cancelada`), buscador por nombre/teléfono, contador de resultados y botón `Limpiar filtros`.
    - `src/components/admin/AdminPanelClient.tsx`: componente cliente que coordina el estado de filtros, recalcula el resumen diario según la fecha activa y filtra el listado en memoria.
    - `src/components/admin/mockData.ts`: funciones `filtrarCitasPanel`, `resolverFechaFiltro`, `formatearFechaLargaISO` y normalización de texto (sin tildes/mayúsculas) y teléfono (sin espacios/guiones), además de un registro adicional para `2026-12-17` (`cita-007`) para validar filtros entre días y estados.
    - `src/app/admin/panel/page.tsx`: delega el renderizado interactivo a `AdminPanelClient` pasando `CITAS_MOCK`.
- [x] **3.B4 · Botones de acción (`Cancelar`, `Reagendar`, `Marcar atendida`) e indicador de avisos**
  - **Archivos creados/actualizados:**
    - `src/components/admin/NotificationStatusList.tsx`: muestra el estado por aviso (`Correo`, `24 h`, `2 h`) como `enviado`, `pendiente` o `fallido` (incluyendo el detalle de error `detalle_error` cuando falla y etiqueta de *Sin consentimiento de avisos* si `acepta_avisos = false`).
    - `src/components/admin/AppointmentActions.tsx`: botones `Marcar atendida`, `Reagendar` y `Cancelar` activos solo cuando la cita está `confirmada`.
    - `src/components/admin/AppointmentActionModals.tsx`: diálogos accesibles (`CancelAppointmentModal` y `RescheduleAppointmentModal`) con cierre mediante tecla `Escape`, selección de fecha y bloques de 30 min (`BLOQUES_HORARIOS_MOCK`) marcando los ocupados como deshabilitados.
    - `src/components/admin/mockData.ts`: constante `BLOQUES_HORARIOS_MOCK` y helper `construirRangoUtcDesdeChile` para transformar fecha y hora de `America/Santiago` a rango UTC de 30 minutos.
    - `src/components/admin/AppointmentsList.tsx` y `src/components/admin/AdminPanelClient.tsx`: integran las columnas/secciones de avisos y acciones, manteniendo actualización simulada en estado local con banner de confirmación.

---

## 2. Próximas etapas (Niveles 5 y 6)

- **Nivel 5 (`5.2` / `5.5`):** conectar el botón `Salir` con Supabase Auth, proteger `/admin/panel` y conectar las acciones reales de cancelar, reagendar, configurar horarios y crear bloqueos.
- **Nivel 6 (`6.1` / `6.5`):** suscribir el panel a Supabase Realtime (`INSERT` y `UPDATE` en `citas` y `notificaciones`) para actualizar el indicador `En vivo`, los conteos y el detalle de envíos (`pendiente`, `enviado`, `fallido` y `detalle_error`) sin recargar la página.
