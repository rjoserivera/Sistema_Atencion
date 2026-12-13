# 08 · Plan de trabajo

## 1. Cronograma por semanas

Cada semana termina con un **release** (ver documento 09). Si el release tiene errores, la semana siguiente se dedica a corregirlos y se sigue trabajando sobre ese mismo release hasta que esté funcional.

| Semana | Objetivo | Resultado esperado |
|---|---|---|
| **0** | Documentación inicial | Documentos 01 a 09 aprobados y `base-inicial` creada |
| **1** | Base del proyecto | Proyecto Next.js, tablas y datos de prueba en Supabase, primer despliegue en Vercel; cada uno arranca su funcionalidad |
| **2** | Desarrollo | Primeras versiones de las 4 funcionalidades |
| **3** | Desarrollo | Funcionalidades completas y primera integración |
| **4** | Integración y pruebas | Flujo completo probado y corregido |
| **5** | Cierre | Despliegue final, manual y presentación |
| **+** | Semanas extra | Solo si el release de alguna semana tiene errores |

Las fechas reales se ponen en el tablero: ____ a ____.

## 2. Responsables por funcionalidad

| Integrante | Funcionalidad | Cubre los requisitos | Cargo extra |
|---|---|---|---|
| A | Agendamiento del cliente | RF01, RF02, RF03 | Revisión de cambios |
| B | Panel en tiempo real | RF06 (con C), RF07, RF10 | Pruebas |
| C | Sesión, cancelar y reagendar | RF06, RF08, RF09 | Documentación |
| D | Avisos | RF04, RF05, RF10 | Despliegue |

## 3. Tareas principales por funcionalidad

| Funcionalidad | Tareas |
|---|---|
| **A · Agendamiento** | Calendario, cálculo de horas libres, formulario, validación, guardado, índice anti choque |
| **B · Panel** | Lista de citas, filtros, suscripción en tiempo real, estado de avisos |
| **C · Sesión y gestión** | Supabase Auth, protección de rutas, enlace personal, cancelar y reagendar |
| **D · Avisos** | Correo de confirmación, WhatsApp, ruta de recordatorios, tarea programada, registro de envíos |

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
