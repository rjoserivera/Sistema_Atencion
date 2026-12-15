# Desarrollo A · Agendamiento del cliente

Bitácora de la funcionalidad **A**: el cliente elige fecha y hora, deja sus datos y recibe la confirmación. Cubre los requisitos **RF01**, **RF02** y **RF03**, y las pantallas **M01**, **M02** y **M03**.

| Documento | Contenido |
|---|---|
| [README](README.md) | Esta página: qué se hizo en la Etapa 1 y próximos pasos |
| [Mockups](mockups.md) | M01, M02 y M03 tal como quedaron, en celular y computador, con sus estados |
| [Casos de uso](casos-de-uso.md) | Diagrama y especificación de CU01 y CU02 según lo construido |
| [Diagramas UML](diagramas.md) | Componentes, clases, estados, secuencia y actividad |

> Documentos generales del proyecto: [02 · Requisitos](../02-requisitos.md), [03 · Casos de uso](../03-casos-de-uso.md), [04 · Diagramas de flujo](../04-diagrama-de-flujo.md), [07 · Mockups](../07-mockups.md) y [Tareas iniciales](../../TAREAS_INICIALES.md).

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

## 2. Próximos pasos

### 2.1 Etapa 2 · API y lógica (nivel 4)

Nueva rama desde la versión más reciente de `main`, por ejemplo `cristianm/AAAA-MM-DD/reserva-api`.

- [ ] **4.1 Utilidades de fecha.** Pasar lo necesario de `fechas.ts` a un lugar que pueda usar el servidor. Si va a `src/lib/`, avisar al grupo porque es compartido.
- [ ] **4.2 `GET /api/disponibilidad?fecha=AAAA-MM-DD`.** Leer `horarios`, `bloqueos` y `citas` activas, y devolver los bloques libres con la misma forma que `BloqueHorario` (`{ hora, estado }`). Aplicar RN01, RN02 y RN03 en el servidor.
- [ ] **4.3 `POST /api/citas`.** Repetir en el servidor las validaciones de M02, validar fecha y hora, crear o reutilizar el cliente (por teléfono o correo) y guardar la cita. `token_gestion` lo genera la base de datos.
- [ ] **4.4 Doble reserva.** El índice único `citas_inicio_activa` ya existe en la migración. Falta capturar el error `23505` y responder "Ese horario acaba de ser reservado" (CU02 A1).
- [ ] **Validaciones compartidas.** Mover `validar` de `FormularioDatos.tsx` a un archivo común que usen el formulario y la API, para que no se desalineen.
- [ ] **Conectar las pantallas.** Reemplazar `datos-mock.ts` por `GET /api/disponibilidad` y la simulación de M02 por `POST /api/citas`. Si la hora se ocupó, volver a M01 con un aviso.

### 2.2 Coordinación con el equipo

- [ ] **Con D:** cambiar los botones y campos por los componentes de `src/components/ui/` cuando estén listos (3.D1), y aplicar la paleta final.
- [ ] **Con D:** el correo de confirmación (6.2) se dispara después de `POST /api/citas`. Acordar qué datos recibe (cita, cliente y `token_gestion`).
- [ ] **Con C:** el enlace del correo lleva a `/cita/[token]` (M04). Confirmar el formato del enlace.
- [ ] **Con B:** las citas creadas por la API deben aparecer en el panel en tiempo real (6.1).

### 2.3 Puntos por confirmar

| Tema | Pregunta | Estado actual |
|---|---|---|
| RN03 | ¿La anticipación mínima es 2 h? | 120 min, marcado "a confirmar" en requisitos |
| Consentimiento | ¿La casilla de avisos es obligatoria para reservar? | Opcional |
| Anticipación máxima | ¿Hasta cuántos días adelante se puede reservar? | Sin límite |
| Feriados | ¿Se cargan todos los feriados de Chile en `bloqueos`? | Solo los 2 del seed |
| Correo sin consentimiento | ¿Se envía igual el correo de confirmación? | M03 lo menciona siempre, porque trae el enlace de gestión |
| `layout.tsx` | Tiene `lang="en"` y el título "Create Next App". Con `lang="en"` los lectores de pantalla leen el español con pronunciación inglesa | Es archivo compartido: avisar a quien corresponda |
| Datos del negocio | ¿Nombre, dirección e indicaciones del negocio para M03 y el evento de calendario? | El evento se llama "Cita reservada", sin lugar |
| Nombre de ramas | La guía pide `nombre-i-AAAA-MM-DD-desc`, pero en GitHub se usan barras | Confirmar el formato |

### 2.4 Antes de unir al release

- [ ] Commit y push de la rama.
- [ ] Revisión de otro integrante (RNF12).
- [ ] Traer los últimos cambios del release y resolver conflictos en la rama propia.
- [ ] Revisar la lista de la sección 6 de [09 · Guía de ramas](../09-guia-de-ramas.md).
