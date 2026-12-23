# 02 · Requisitos

## 1. Requisitos funcionales

Prioridad: **Alta** (sin esto no funciona), **Media** (importante), **Baja** (si hay tiempo).

| Código | Requisito | Prioridad |
|---|---|---|
| RF01 | El cliente ve los horarios disponibles para la fecha elegida | Alta |
| RF02 | El cliente agenda indicando fecha, hora, nombre, teléfono y correo | Alta |
| RF03 | El sistema impide dos citas activas en el mismo bloque | Alta |
| RF04 | El sistema envía un correo de confirmación al agendar | Alta |
| RF05 | El sistema envía recordatorios por WhatsApp 24 h y 2 h antes | Alta |
| RF06 | El administrador inicia sesión para acceder al panel | Alta |
| RF07 | El panel muestra las citas y se actualiza en tiempo real | Alta |
| RF08 | El cliente cancela o reagenda su cita con un enlace personal | Media |
| RF09 | El administrador cancela o reagenda cualquier cita | Media |
| RF10 | El panel muestra el estado de los envíos (enviado o fallido) | Media |
| RF11 | El administrador configura días y horario de atención | Baja |
| RF12 | El administrador bloquea fechas (feriados o vacaciones) | Baja |

## 2. Requisitos no funcionales

| Código | Categoría | Requisito |
|---|---|---|
| RNF01 | Usabilidad | Se adapta a celular y computador |
| RNF02 | Usabilidad | Agendar toma como máximo 4 pasos |
| RNF03 | Seguridad | Solo el administrador autenticado ve los datos de los clientes |
| RNF04 | Seguridad | Las claves están en variables de entorno y no en el repositorio |
| RNF05 | Seguridad | Las tareas programadas se protegen con un secreto |
| RNF06 | Datos personales | Se pide consentimiento para los avisos, considerando la Ley 21.719 |
| RNF07 | Fiabilidad | La base de datos impide la doble reserva aunque dos personas reserven a la vez |
| RNF08 | Fiabilidad | Si falla un envío, se registra y no se cae el sistema |
| RNF09 | Rendimiento | Las pantallas principales cargan en pocos segundos |
| RNF10 | Compatibilidad | Funciona en los navegadores actuales |
| RNF11 | Tiempo | Todas las horas usan la zona horaria de Chile |
| RNF12 | Mantenibilidad | Código en TypeScript, con revisión de otro integrante antes de unir ramas |

## 3. Reglas de negocio (propuesta)

| Código | Regla |
|---|---|
| RN01 | Cada cita dura 30 minutos |
| RN02 | No se puede agendar en una fecha u hora pasada |
| RN03 | Se necesita una anticipación mínima de 2 horas para agendar |
| RN04 | Una cita cancelada libera su bloque |
| RN05 | Si la cita se toma con menos de 24 h de anticipación, solo se envía el recordatorio que aún corresponda |
| RN06 | No se envían recordatorios de citas canceladas |
| RN07 | El cliente puede cancelar o reagendar hasta 2 horas antes de la cita |
| RN08 | Solo se envían avisos a quien dio su consentimiento |

## 4. Estados de una cita

| Estado | Significado |
|---|---|
| `confirmada` | Reservada y activa |
| `cancelada` | Anulada por el cliente o el administrador |
| `atendida` | La cita ya se realizó |

## 5. Matriz de trazabilidad

Sirve para comprobar que cada requisito tiene caso de uso, datos y pantalla.

| Requisito | Caso de uso | Tablas | Pantalla |
|---|---|---|---|
| RF01 | CU01 | citas, horarios, bloqueos | M01 |
| RF02, RF03 | CU02 | clientes, citas | M01, M02, M03 |
| RF04 | CU02, CU08 | notificaciones | M03 |
| RF05 | CU08 | notificaciones | Panel (M06) |
| RF06 | CU05 | Supabase Auth | M05 |
| RF07 | CU06 | citas | M06 |
| RF08 | CU03, CU04 | citas | M04 |
| RF09 | CU07 | citas | M06 |
| RF10 | CU06 | notificaciones | M06 |
| RF11, RF12 | CU07 | horarios, bloqueos | M06 |
