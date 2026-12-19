# Desarrollo A · Casos de uso

Detalle de los casos de uso de la funcionalidad **A**: **CU01 Consultar disponibilidad** y **CU02 Agendar cita**. Amplía [03 · Casos de uso](../03-casos-de-uso.md) con lo que se construyó en la Etapa 1 y lo que falta en la Etapa 2.

## 1. Diagrama de casos de uso

```mermaid
flowchart LR
    Cliente([👤 Cliente])
    Sistema([⚙️ Sistema de avisos · D])

    subgraph A[Funcionalidad A · Agendamiento]
        CU01[CU01 Consultar disponibilidad]
        CU02[CU02 Agendar cita]
        V1[Validar datos del cliente]
        V2[Validar que el bloque siga libre]
    end

    CU08[CU08 Enviar avisos]

    Cliente --> CU01
    Cliente --> CU02
    CU02 -. include .-> CU01
    CU02 -. include .-> V1
    CU02 -. include .-> V2
    CU02 -. dispara .-> CU08
    Sistema --> CU08
```

| Relación | Significado |
|---|---|
| CU02 incluye CU01 | Para agendar, el cliente siempre consulta primero las horas libres |
| CU02 incluye validaciones | Los datos y el bloque se validan en cada reserva |
| CU02 dispara CU08 | Al guardar la cita se envía el correo de confirmación y se programan los recordatorios (funcionalidad D) |

## 2. Actores

| Actor | Descripción |
|---|---|
| Cliente | Persona que reserva. No necesita cuenta |
| Sistema de avisos | Funcionalidad D: correo de confirmación y recordatorios. Participa al final de CU02 |

---

## 3. CU01 · Consultar disponibilidad

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Pantalla | M01 |
| Requisitos | RF01 · RN01, RN02, RN03 · RNF01, RNF11 |
| Precondición | Ninguna |
| Disparador | El cliente entra a `/reservar` |
| Postcondición | El cliente ve las horas libres del día elegido |

**Flujo normal**

1. El sistema muestra el calendario del mes actual, con hoy marcado, y la próxima hora disponible.
2. El cliente elige un día habilitado (con el mouse, el dedo o el teclado).
3. El sistema muestra los bloques de 30 minutos del día agrupados en Mañana y Tarde, separando disponibles y ocupados.
4. El cliente puede cambiar de día o de mes y el sistema actualiza las horas.

**Flujos alternativos**

| Código | Situación | Respuesta del sistema |
|---|---|---|
| A1 | No quedan horas libres en el día | El día aparece deshabilitado. Si es hoy y ya estaba elegido, muestra "No quedan horas para este día. Prueba con otra fecha." |
| A2 | Día pasado, fin de semana o feriado | El día aparece deshabilitado y no se puede elegir |
| A3 | El día elegido es hoy | Oculta las horas pasadas y las que no cumplen 2 h de anticipación |
| A4 | El cliente intenta ir a un mes anterior al actual | La flecha ◀ está deshabilitada y el teclado no pasa de hoy |
| A5 | El cliente pulsa **Elegir esta hora** en el atajo | El sistema elige la primera fecha y hora libres de los próximos 60 días y muestra su mes |

**Reglas aplicadas**

| Regla | Cómo se cumple |
|---|---|
| RN01 · Citas de 30 min | La grilla se arma con `duracion_minutos` del horario del día |
| RN02 · Sin fechas pasadas | Días anteriores a hoy deshabilitados y horas pasadas ocultas |
| RN03 · Anticipación de 2 h | Las horas de hoy que empiezan antes de "ahora + 120 min" se ocultan |
| RNF11 · Hora de Chile | "Hoy" y "ahora" se calculan en `America/Santiago`, sin importar la zona del dispositivo |

**Estado de implementación**

| Etapa | Estado |
|---|---|
| Etapa 1 · Pantalla | ✅ Con datos ficticios (`datos-mock.ts`) |
| Etapa 2 · API | ⬜ `GET /api/disponibilidad` debe aplicar las mismas reglas en el servidor con datos reales |

---

## 4. CU02 · Agendar cita

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Pantallas | M01, M02, M03 |
| Requisitos | RF02, RF03 · RN08 · RNF02, RNF06, RNF07 |
| Precondición | Existe al menos un bloque libre |
| Disparador | El cliente pulsa **Continuar** con fecha y hora elegidas |
| Postcondición | Cita guardada en estado `confirmada` y cliente registrado |

**Flujo normal**

1. El cliente elige fecha y hora (CU01) y pulsa **Continuar**.
2. El sistema muestra M02 con el resumen de la fecha y hora.
3. El cliente escribe nombre, celular y correo, y decide si acepta los avisos.
4. El cliente pulsa **Confirmar cita**.
5. El sistema valida los datos.
6. El sistema vuelve a validar que el bloque siga libre y guarda la cita. *(Etapa 2)*
7. El sistema muestra M03 con la fecha, el horario, el correo y botones para agregar la cita al calendario.
8. El sistema de avisos envía el correo de confirmación y programa los recordatorios si el cliente aceptó. *(Funcionalidad D)*

**Flujos alternativos**

| Código | Situación | Respuesta del sistema |
|---|---|---|
| A1 | El bloque se ocupó mientras el cliente llenaba el formulario | La base de datos rechaza la cita (índice `citas_inicio_activa`, error `23505`). Se vuelve a M01 con "Ese horario acaba de ser reservado". *(Etapa 2)* |
| A2 | Datos inválidos | Se muestra el error bajo cada campo y el foco va al primero. No se envía nada |
| A3 | Falla el correo de confirmación | La cita queda guardada y el error se registra en `notificaciones` (RNF08, funcionalidad D) |
| A4 | El cliente pulsa ◀ Volver, **Cambiar** o el botón Atrás del navegador en M02 | Vuelve a M01 conservando fecha, hora y datos escritos |
| A5 | El cliente no acepta los avisos | Se agenda igual. M03 indica que no recibirá recordatorios por WhatsApp (RN08) |
| A6 | El correo parece mal escrito (por ejemplo `gmial.con`) | Se sugiere la corrección. El cliente puede aceptarla o seguir con lo que escribió. Para evitar el error, al escribir la `@` se ofrece una lista de dominios comunes que el cliente puede elegir o ignorar |
| A7 | El cliente pulsa Atrás del navegador en M03 | Empieza una reserva nueva en M01. No vuelve al formulario ya enviado |
| A8 | El cliente recarga la página en M02 o M03 | Vuelve a M01 sin datos (por ahora se guardan solo en la pantalla) |

**Datos que se piden**

| Campo | Regla | Columna en la base de datos |
|---|---|---|
| Nombre | Obligatorio, 2 a 100 caracteres | `clientes.nombre` |
| Celular | `+56 9` + 8 dígitos | `clientes.telefono` como `+569XXXXXXXX` |
| Correo | Obligatorio, formato válido, máximo 150 caracteres | `clientes.correo` |
| Acepta avisos | Sí o no | `clientes.acepta_avisos` |
| Fecha y hora | Elegidas en M01, hora de Chile | `citas.inicio` y `citas.fin` en UTC |

**Estado de implementación**

| Etapa | Estado |
|---|---|
| Etapa 1 · Pantallas | ✅ Pasos 1 a 5 y 7 con simulación del envío. Alternativos A2 y A4 a A8 |
| Etapa 2 · API | ⬜ Paso 6 y alternativo A1 con `POST /api/citas` |
| Funcionalidad D | ⬜ Paso 8 y alternativo A3 |

---

## 5. Trazabilidad

| Requisito | Caso de uso | Pantalla | Componente | Estado |
|---|---|---|---|---|
| RF01 | CU01 | M01 | `Calendario`, `GrillaHoras`, `SelectorFechaHora` | Pantalla ✅ · API ⬜ |
| RF02 | CU02 | M01, M02, M03 | `FormularioDatos`, `Confirmacion`, `FlujoReserva` | Pantalla ✅ · API ⬜ |
| RF03 | CU02 A1 | M01 | `POST /api/citas` + índice único | ⬜ |
| RNF01 | CU01, CU02 | M01, M02, M03 | Todas | ✅ |
| RNF02 | CU02 | M01 → M03 | `FlujoReserva` (3 pasos) | ✅ |
| RNF06 | CU02 | M02 | Casilla de consentimiento | ✅ |
| RNF11 | CU01 | M01 | `fechas.ts`, `useAhoraSantiago` | ✅ |
