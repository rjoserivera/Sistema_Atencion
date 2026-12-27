# Desarrollo A · Agendamiento del cliente

Bitácora de la funcionalidad **A**: el cliente elige fecha y hora, deja sus datos y recibe la confirmación. Cubre los requisitos **RF01**, **RF02** y **RF03**, y las pantallas **M01**, **M02** y **M03**.

| Documento | Contenido |
|---|---|
| [README](README.md) | Esta página: bitácora semanal y próximos pasos |
| [Mockups](mockups.md) | M01, M02 y M03 tal como quedaron, en celular y computador, con sus estados |
| [Casos de uso](casos-de-uso.md) | Diagrama y especificación de CU01 y CU02 según lo construido |
| [Diagramas UML](diagramas.md) | Componentes, clases, estados, secuencia y actividad |

> Documentos generales del proyecto: [02 · Requisitos](../02-requisitos.md), [03 · Casos de uso](../03-casos-de-uso.md), [04 · Diagramas de flujo](../04-diagrama-de-flujo.md), [07 · Mockups](../07-mockups.md) y [Tareas iniciales](../../TAREAS_INICIALES.md).

---

## Bitácora semanal

| Semana | Período | Etapa | Estado |
|---|---|---|---|
| 1 | 13–18 dic 2026 | Etapa 1 · Pantallas con datos ficticios | ✅ Completada |
| 2 | 15–18 dic 2026 | Etapa 2 · API y lógica real (conexión a Supabase) | ✅ Completada |
| 3 | 21–25 dic 2026 | Integración con otros integrantes + pulido | ⏳ Pendiente |
| 4 | 28 dic–1 ene 2027 | Integración final y pruebas de flujo completo | ⏳ Pendiente |
| 5 | 5–9 ene 2027 | Cierre, despliegue final y presentación | ⏳ Pendiente |

> Las fechas de las semanas 3–5 son tentativas. Se ajustan al ritmo real del equipo.

---

## 1. Etapa 1 · Pantallas con datos ficticios ✅

| Campo | Detalle |
|---|---|
| Rama | `cristianm/2026-12-13/reserva-pantallas` (creada desde `main`) |
| Tareas | 3.A1, 3.A2, 3.A3 y 3.A4 de [TAREAS_INICIALES.md](../../TAREAS_INICIALES.md) |
| Ruta | `/reservar` |
| Estado | Pantallas terminadas con datos ficticios. Falta revisión de otro integrante antes de unir (RNF12) |

### 1.1 Qué se construyó

- [x] **3.A1 · M01 Elegir fecha y hora**
  - Calendario mensual (lunes a domingo) con flechas para cambiar de mes. No deja retroceder antes del mes actual.
  - Hoy se marca con un círculo. Los días pasados, fines de semana y feriados quedan deshabilitados.
  - Grilla de bloques de 30 min (RN01) con tres estados: disponible, seleccionado y ocupado (tachado).
  - Si el día elegido es hoy, se ocultan las horas pasadas y las que no cumplen 2 h de anticipación (RN02 y RN03).
  - Barra inferior con el resumen ("Martes 15 dic · 09:30") y el botón **Continuar**, que solo se activa con fecha y hora elegidas.
- [x] **3.A2 · M02 Tus datos**
  - Resumen de la fecha y hora elegidas y botón **◀ Volver**.
  - Nombre (2 a 100 caracteres), celular con prefijo fijo `+56 9` y 8 dígitos, y correo con formato válido.
  - Casilla de consentimiento de avisos con referencia a la Ley 21.719 (RNF06).
  - Los errores aparecen bajo cada campo al intentar confirmar, y el foco salta al primer campo con error.
  - El botón **Confirmar cita** simula el envío ("Confirmando…") por 0,8 s.
- [x] **3.A3 · M03 Confirmación**
  - "¡Cita confirmada!" con la fecha, la hora y el correo ingresado.
  - El texto de recordatorios por WhatsApp cambia según si se aceptaron los avisos.
  - Botón **Volver al inicio** (`/`).
- [x] **3.A4 · Paso a paso M01 → M02 → M03**
  - Estado local en el navegador. Al volver de M02 a M01 se conservan la fecha, la hora y los datos escritos, y el calendario abre en el mes elegido.
  - Indicador "Paso X de 3". Al cambiar de paso, la página sube y el foco va al indicador (lectores de pantalla).

### 1.2 Mejoras de usabilidad (UX)

Aplicadas después de revisar las pantallas contra recomendaciones de usabilidad (Nielsen Norman Group, Baymard Institute) y accesibilidad (WCAG 2.2 y el patrón de selector de fechas de WAI-ARIA).

| Pantalla | Mejora |
|---|---|
| M01 | Los días hábiles sin ninguna hora libre quedan deshabilitados, igual que fines de semana y feriados |
| M01 | Atajo "Próxima hora disponible" con botón **Elegir esta hora** (busca en los próximos 60 días) |
| M01 | Horas agrupadas en **Mañana** y **Tarde**, con la cantidad de horas libres de cada grupo |
| M01 | Duración visible: "Citas de 30 minutos" y resumen con rango ("09:00 a 09:30") |
| M01 | Calendario usable con teclado: flechas, Inicio/Fin, Re Pág/Av Pág. Solo el día activo recibe Tab |
| M02 | Cada campo se valida al salir de él, no solo al pulsar Confirmar |
| M02 | Sugerencia de corrección de correo ("¿Quisiste decir camila@gmail.com?") para dominios comunes mal escritos |
| M02 | Lista de dominios comunes al escribir la `@` (gmail.com, hotmail.com, outlook.com…), filtrada mientras se escribe y usable con dedo, mouse o teclado |
| M02 | Enlace **Cambiar** junto al resumen, además de **◀ Volver** |
| M03 | Botones **Google Calendar** y **Apple u Outlook (.ics)** para agregar la cita al calendario, con aviso 2 h antes en el `.ics` |
| M03 | Horario con inicio, término y duración ("09:00 a 09:30 · 30 minutos") |
| General | El botón **Atrás** del navegador vuelve al paso anterior (`?paso=2`, `?paso=3`). Tras confirmar, Atrás empieza una reserva nueva y no vuelve al formulario enviado |
| General | El desplazamiento al cambiar de paso respeta la opción "reducir movimiento" del sistema |

Quedaron fuera, por depender de otros:

| Recomendación | Por qué no se hizo |
|---|---|
| `lang="es"` para que los lectores de pantalla lean en español | Está en `src/app/layout.tsx`, archivo compartido. Hay que avisar al grupo |
| Dirección del negocio y qué llevar en M03 | No hay datos del negocio en el sistema |
| Enlace directo a M04 (cambiar o cancelar) en M03 | Necesita el `token_gestion` que entregará la API (Etapa 2) |
| Prueba con 5 usuarios reales | Se hace con el equipo antes del release |

### 1.3 Archivos

Todo quedó dentro de las carpetas asignadas a A. No se tocaron `src/types/index.ts`, `layout.tsx`, `globals.css` ni `supabase/migrations/`.

| Archivo | Qué hace |
|---|---|
| `src/app/(cliente)/reservar/page.tsx` | Página `/reservar`: título y metadatos |
| `src/components/reserva/FlujoReserva.tsx` | Paso a paso y estado compartido entre pantallas |
| `src/components/reserva/SelectorFechaHora.tsx` | M01 completa (calendario + horas + barra Continuar) |
| `src/components/reserva/Calendario.tsx` | Calendario mensual |
| `src/components/reserva/GrillaHoras.tsx` | Grilla de bloques de 30 min |
| `src/components/reserva/FormularioDatos.tsx` | M02 y sus validaciones |
| `src/components/reserva/Confirmacion.tsx` | M03 |
| `src/components/reserva/fechas.ts` | Funciones de fecha y hora en `America/Santiago` |
| `src/components/reserva/useAhoraSantiago.ts` | Lee la hora actual de Chile solo en el navegador |
| `src/components/reserva/datos-mock.ts` | Horarios, feriados y horas ocupadas ficticias |

### 1.4 Datos ficticios

`datos-mock.ts` imita `supabase/seed.sql` para poder probar sin base de datos:

| Dato | Valor |
|---|---|
| Días de atención | Lunes a viernes |
| Horario | 09:00 a 18:00, bloques de 30 min (último bloque 17:30) |
| Feriados | 25 dic 2026 (Navidad) y 1 ene 2027 (Año Nuevo) |
| Horas ocupadas | Se calculan a partir de la fecha y la hora: siempre las mismas para un día dado |
| Anticipación mínima | 120 minutos (`ANTICIPACION_MINIMA_MINUTOS`) |
| Límite hacia adelante | Ninguno: el calendario avanza sin tope |

### 1.5 Decisiones técnicas

| Decisión | Por qué |
|---|---|
| Fechas como texto `AAAA-MM-DD` y hora de Chile con `Intl` | Evita errores por la zona horaria del navegador (RNF11) |
| La hora actual solo se lee en el navegador (`useSyncExternalStore`) | El proyecto usa `cacheComponents` de Next.js, que no permite leer la hora al prerenderizar en el servidor. Mientras carga se ve una silueta gris |
| Teléfono: se guardan solo 8 dígitos y se arma `+569XXXXXXXX` | Es el formato que necesita Twilio para WhatsApp |
| Casilla de avisos opcional | RN08 dice que solo se avisa a quien consiente, no que sea obligatorio para reservar. **Por confirmar con el equipo** |
| Color de acento azul (`blue-600`) | Provisorio hasta que D defina la paleta (3.D4) |
| Paso guardado en la URL con `history.pushState` | Next.js admite la API nativa del historial. Así funciona el botón Atrás sin recargar ni perder lo elegido |
| Días no disponibles con `aria-disabled` en vez de `disabled` | El teclado puede recorrerlos (patrón WAI-ARIA), pero no se pueden elegir |
| Hora de Chile a UTC con `aInstanteUTC` (`fechas.ts`) | Para los enlaces de calendario. Considera el horario de verano. Servirá también para guardar `citas.inicio` en la Etapa 2 |

### 1.6 Cómo se verificó

- `npx tsc --noEmit` y `npm run lint` sin errores.
- Flujo completo probado en el navegador: celular (375 px), tablet (768 px) y computador (1280 px), en modo claro y oscuro. Sin desbordes horizontales.
- Casos probados: feriado deshabilitado, mes siguiente, volver conservando la selección, hora ocupada no seleccionable, errores de formulario, teléfono con letras (se descartan) y confirmación con y sin consentimiento.
- Mejoras UX: atajo de próxima hora, grupos Mañana/Tarde, validación al salir del campo, sugerencia `gmial.con` → `gmail.com`, enlace Cambiar, botones Atrás y Adelante del navegador en los tres pasos, reinicio tras confirmar, navegación con teclado (incluido el cambio de mes y el límite de hoy) y enlace de Google Calendar con la hora UTC correcta (09:00 en Chile = 12:00 UTC en verano).

---

## 2. Etapa 2 · API y lógica real ✅

**Semana:** 15–18 dic 2026 · Rama: `cristianm/2026-12-13/reserva-pantallas` (misma rama, se agregó la API como parte de esta entrega)

### 2.1 Qué se construyó

- [x] **`GET /api/disponibilidad?fecha=AAAA-MM-DD`**
  - Consulta `horarios` (lunes–viernes 09:00–18:00, bloques de 30 min), `bloqueos` (feriados) y `citas` activas.
  - Aplica anticipación mínima de 120 min para las horas de hoy (RN02 y RN03).
  - Respuestas: `200` bloques con estado `libre/ocupado`, `400` fecha inválida, `404` sin horario ese día (fin de semana sin config), `409` día bloqueado (feriado), `500` error interno.
- [x] **`POST /api/citas`**
  - Valida nombre, teléfono (8 dígitos → `+569XXXXXXXX`), correo y que fecha/hora existan en el horario.
  - Crea o reutiliza cliente por teléfono.
  - Convierte la hora de Chile a UTC con `aInstanteUTC` (considera horario de verano).
  - Responde `201` con `{ cita: { id, inicio, fin, token_gestion }, cliente: { id } }`.
  - Captura el error `23505` (índice único `citas_inicio_activa`) y responde `409 hora ocupada` (CU02 A1).
- [x] **`useDisponibilidad(fecha)`** — hook que llama a `GET /api/disponibilidad`, cancela peticiones obsoletas con `AbortController` y mapea `libre → disponible`.
- [x] **M01 conectado** — `SelectorFechaHora` reemplazó `datos-mock` por el hook; `buscarProximaHora` consulta la API día a día para el atajo "primera hora libre"; `esDiaReservableCliente` hace la verificación rápida de fin de semana y fecha pasada sin llamar a la API.
- [x] **M02 conectado** — `FormularioDatos` reemplazó el `setTimeout` por `fetch POST /api/citas`; llama a `onHoraOcupada` si la API responde `409`.
- [x] **Flujo hora ocupada** — `FlujoReserva` vuelve a M01 con aviso contextual si la hora fue tomada mientras el usuario llenaba el formulario.
- [x] **M03 recibe datos reales** — `Confirmacion` recibe el `ResultadoCita` con `id` y `token_gestion` (listo para Etapa 3 cuando C entregue el enlace de gestión).
- [x] `.env.local` configurado con `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` (no se sube al repositorio).

### 2.2 Archivos nuevos o modificados en Etapa 2

| Archivo | Cambio |
|---|---|
| `src/app/api/disponibilidad/route.ts` | Nuevo: `GET /api/disponibilidad` |
| `src/app/api/citas/route.ts` | Nuevo: `POST /api/citas` |
| `src/components/reserva/useDisponibilidad.ts` | Nuevo: hook de disponibilidad |
| `src/components/reserva/SelectorFechaHora.tsx` | Reemplaza datos-mock por API real |
| `src/components/reserva/FormularioDatos.tsx` | Llama a `POST /api/citas` |
| `src/components/reserva/FlujoReserva.tsx` | Maneja `409` y pasa `ResultadoCita` |
| `src/components/reserva/Confirmacion.tsx` | Acepta prop `cita` opcional |

### 2.3 Cómo se verificó

- `npx tsc --noEmit` y `npx eslint` sin errores ni advertencias.
- `GET /api/disponibilidad` probado: día hábil (200 con 18 bloques), sábado (404), 25 dic (409 feriado), fecha inválida (400), hoy (todos ocupados por anticipación mínima).
- `POST /api/citas` probado: datos inválidos (400 con detalle por campo), cita válida (201 con UUID y `token_gestion`), mismo bloque dos veces (409 índice único activo).
- Flujo completo M01 → M02 → M03 probado en el navegador con datos reales de Supabase.

---

## 3. Próximos pasos

### 3.1 Semana 3 · 21–25 dic 2026 · Integración con el equipo

Estos ítems dependen de lo que entreguen los otros integrantes. Se trabajan en la misma rama o en una nueva según el estado del release.

#### Con D (correo de confirmación)

- [ ] Agregar la llamada al servicio de correo después de `POST /api/citas` exitoso. D debe confirmar la interfaz (parámetros esperados: `id_cita`, `token_gestion`, `nombre`, `correo`, `inicio`).
- [ ] Verificar que M03 coincida con lo que llega en el correo (texto, horario, enlace de gestión).

#### Con C (enlace de gestión M04)

- [ ] Mostrar el enlace `/cita/[token_gestion]` en M03 cuando C confirme el formato de ruta.
  > El `token_gestion` ya está disponible desde `POST /api/citas`. Solo falta el path.
- [ ] Coordinar si M03 muestra el enlace directamente o solo lo menciona como "revisa tu correo".

#### Con B (panel en tiempo real)

- [ ] Verificar que las citas creadas por `POST /api/citas` aparezcan en el panel de B sin recargar.
  > La cita se guarda en la tabla `citas` con `estado = 'activa'`. B solo necesita suscribirse a esa tabla.

- **Mejoras Nivel 4 (26 dic 2026 · rama `Matiasz/26-12-2026/nivel4-logica-api`, ver [11 · Nivel 4](../11-nivel4-logica-y-api.md)):**
  - [x] Utilidades de fechas y zona horaria `America/Santiago` centralizadas en `src/lib/fechas.ts` (incluye `rangoDiaSantiagoUTC` para consultar citas del día completo en Chile y `esFechaValidaISO`).
  - [x] `GET /api/disponibilidad`: corregido el filtro UTC a `rangoDiaSantiagoUTC`, exclusión de fechas pasadas (`RN02`) y detección de traslapes `[inicio, fin)`.
  - [x] `POST /api/citas`: validaciones compartidas en `src/lib/validaciones.ts` (acepta 8 dígitos y E.164 internacional), validación en servidor de `horarios` y `bloqueos`, y respuesta `409` con `"Ese horario acaba de ser reservado"`.

#### Mejoras propias

- [ ] **Feriados automáticos.** Cargar los feriados de Chile desde la API pública `api.boostr.cl/holidays.json` y compararlos con la tabla `bloqueos`. Actualmente solo hay Navidad y Año Nuevo en el seed.
- [x] **Validaciones compartidas.** Movidas a `src/lib/validaciones.ts` para compartirlas con `POST /api/citas`.
- [ ] **Push y pull request** de la rama `cristianm/2026-12-13/reserva-pantallas` para revisión de otro integrante (RNF12).

### 3.2 Semana 4 · 28 dic–1 ene 2027 · Integración final y pruebas

- [ ] Traer los cambios del `release/semana-NN` y resolver conflictos.
- [ ] Prueba del flujo completo end-to-end: reservar → recibir correo → ver en panel → cancelar (C/D) → no aparece en panel.
- [ ] Verificar responsividad en celular (375 px), tablet y escritorio.
- [ ] Probar accesibilidad con lector de pantalla (VoiceOver / NVDA) en M01 y M02.
- [ ] Revisar la lista de "terminado" del [plan de trabajo](../08-plan-de-trabajo.md) para cada pantalla.

### 3.3 Semana 5 · 5–9 ene 2027 · Cierre

- [ ] Despliegue final en Vercel (D configura las variables de entorno en producción).
- [ ] Manual de usuario para las pantallas M01, M02 y M03.
- [ ] Slide de presentación: flujo de reserva con capturas de pantalla.

### 3.4 Puntos por confirmar con el equipo

| Tema | Pregunta | Estado actual |
|---|---|---|
| RN03 | ¿La anticipación mínima es 2 h? | 120 min en la API; a confirmar con el equipo |
| Consentimiento | ¿La casilla de avisos es obligatoria para reservar? | Opcional (RN08 no lo exige) |
| Anticipación máxima | ¿Hasta cuántos días adelante se puede reservar? | Sin límite (busca 60 días para el atajo) |
| Feriados | ¿Se cargan todos los feriados de Chile en `bloqueos`? | Solo Navidad y Año Nuevo en el seed |
| Correo sin consentimiento | ¿Se envía el correo de confirmación aunque no se acepten avisos? | M03 lo menciona siempre (trae el enlace de gestión) |
| `layout.tsx` | Tiene `lang="en"`. Los lectores de pantalla leen el español con pronunciación inglesa | Archivo compartido: avisar a C (encargado de documentación) |
| Datos del negocio | ¿Nombre, dirección e indicaciones para M03 y el evento de calendario? | El evento dice "Cita reservada", sin lugar |
| Token en M03 | ¿Mostrar el enlace de gestión directo o solo mencionar "revisa tu correo"? | Esperando a C |

### 3.5 Antes de unir al release

- [ ] Push de la rama actual.
- [ ] Pull request y revisión de otro integrante (RNF12).
- [ ] Traer los últimos cambios del release y resolver conflictos.
- [ ] Revisar la lista completa de la sección 6 de [09 · Guía de ramas](../09-guia-de-ramas.md).
