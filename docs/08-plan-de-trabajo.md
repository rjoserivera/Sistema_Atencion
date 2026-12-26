# 08 · Plan de trabajo

## 1. Cronograma por semanas

Cada semana termina con un **release** (ver documento 09). Si el release tiene errores, la semana siguiente se dedica a corregirlos y se sigue trabajando sobre ese mismo release hasta que esté funcional.

| Semana | Período | Objetivo | Resultado esperado | Estado |
|---|---|---|---|---|
| **0** | Antes del 13 dic 2026 | Documentación inicial | Documentos 01 a 09 aprobados y `base-inicial` creada | ✅ |
| **1** | 13–18 dic 2026 | Base del proyecto + inicio de funcionalidades | Proyecto Next.js, schema Supabase, pantallas con datos ficticios (A) | ✅ |
| **2** | 15–18 dic 2026 | Desarrollo · APIs y lógica real | Conexión a Supabase, endpoints disponibilidad y citas, pantallas conectadas (A) | ✅ A completado |
| **3** | 21–26 dic 2026 | Desarrollo · Integración y Nivel 4 | Funcionalidades B, C, D; refinamiento Nivel 4 (`src/lib/fechas.ts`, `validaciones.ts`, pruebas reales Supabase, doc [11](11-nivel4-logica-y-api.md)) | ⏳ En curso (Nivel 4 ✅) |
| **4** | 28 dic–1 ene 2027 | Integración final y pruebas | Flujo completo probado end-to-end | ⏳ |
| **5** | 5–9 ene 2027 | Cierre | Despliegue final, manual y presentación | ⏳ |
| **+** | Según necesidad | Semanas extra | Solo si el release de alguna semana tiene errores | — |

> Las fechas de las semanas 3–5 son tentativas y dependen del ritmo del equipo.

## 2. Responsables por funcionalidad

| Integrante | Funcionalidad | Cubre los requisitos | Cargo extra |
|---|---|---|---|
| A | Agendamiento del cliente | RF01, RF02, RF03 | Revisión de cambios |
| B | Panel en tiempo real | RF06 (con C), RF07, RF10 | Pruebas |
| C | Sesión, cancelar y reagendar | RF06, RF08, RF09 | Documentación |
| D | Avisos | RF04, RF05, RF10 | Despliegue |

## 3. Tareas principales por funcionalidad

| Funcionalidad | Tareas | Estado |
|---|---|---|
| **A · Agendamiento** | Calendario, cálculo de horas libres, formulario, validación, guardado, índice anti choque | ✅ Pantallas + API completadas. Pendiente: integración con D (correo) y C (enlace gestión) |
| **B · Panel** | Lista de citas, filtros, suscripción en tiempo real, estado de avisos | ⏳ |
| **C · Sesión y gestión** | Supabase Auth, protección de rutas, enlace personal, cancelar y reagendar | ⏳ |
| **D · Avisos** | Correo de confirmación, WhatsApp, ruta de recordatorios, tarea programada, registro de envíos | ⏳ |

### 3.1 Tareas pendientes de A para las próximas semanas

| Tarea | Semana | Depende de |
|---|---|---|
| Mostrar enlace de gestión en M03 (`/cita/[token]`) | 3 | C: que confirme el formato de ruta |
| Llamar al servicio de correo tras `POST /api/citas` | 3 | D: que confirme la interfaz de llamada |
| Feriados automáticos desde `api.boostr.cl/holidays.json` | 3 | — |
| Mover `validar()` a `src/lib/validaciones.ts` | 3 | — |
| Push + PR + revisión de otro integrante | 3 | — |
| Prueba end-to-end del flujo completo (reservar → correo → panel) | 4 | B, C y D |
| Verificación de accesibilidad con lector de pantalla | 4 | — |
| Slide de presentación M01–M03 | 5 | — |

## 4. Tablero de tareas

Columnas: **Pendiente → En curso → En revisión → Listo**.

Cada tarea lleva: título, responsable, requisito asociado, fecha y la rama donde se trabaja.

## 5. Ritmo semanal

| Día | Actividad |
|---|---|
| Lunes | Reunión de planificación: se reparten tareas y se crean las ramas |
| Martes a jueves | Desarrollo; cambios subidos a la rama propia a diario |
| Jueves | Cada uno deja su rama lista para el release |
| Viernes | Se unen las ramas en el release y se prueba. Si funciona, pasa a `main` |

El **responsable de release** rota cada semana: A, B, C, D y vuelta a A.

## 6. Definición de «terminado»

Una tarea está terminada cuando:

- [ ] Cumple lo que dice el requisito.
- [ ] Funciona en celular y en computador.
- [ ] Se probó con casos normales y de error.
- [ ] No deja claves ni datos reales en el código.
- [ ] Otro integrante la revisó.
- [ ] La documentación afectada está actualizada.

## 7. Riesgos

| Riesgo | Probabilidad | Qué hacer |
|---|---|---|
| Twilio demora en aprobar la plantilla de WhatsApp | Alta | Pedirla en la semana 0 y probar con el entorno de pruebas |
| El servicio de correo exige un dominio verificado | Media | Revisarlo en la semana 1 |
| Conflictos al unir ramas | Media | Ramas pequeñas, traer los cambios del release seguido y avisar si se toca una tabla |
| Un integrante se atrasa | Media | Revisión en cada reunión y apoyo del resto |
| Límites de los planes gratuitos | Baja | Revisar los límites y usar datos de prueba |
| Zona horaria mal manejada | Media | Guardar en UTC y mostrar en hora de Chile |
| Un release con errores retrasa el cierre | Media | Dejar semanas extra en el plan |

## 8. Comunicación

- Canal diario: ____.
- Si alguien se bloquea más de medio día, lo avisa en el canal.
- Los acuerdos importantes se anotan en el acta o en el tablero.
