# 03 · Casos de uso

## 1. Diagrama

```mermaid
flowchart LR
    Cliente([👤 Cliente])
    Admin([🛠️ Administrador])
    Sistema([⚙️ Sistema])

    subgraph SA[Sistema de Agendamiento]
        CU01[CU01 Consultar disponibilidad]
        CU02[CU02 Agendar cita]
        CU03[CU03 Cancelar cita]
        CU04[CU04 Reagendar cita]
        CU05[CU05 Iniciar sesión]
        CU06[CU06 Ver citas en el panel]
        CU07[CU07 Gestionar citas y horarios]
        CU08[CU08 Enviar avisos]
    end

    Cliente --> CU01
    Cliente --> CU02
    Cliente --> CU03
    Cliente --> CU04
    Admin --> CU05
    Admin --> CU06
    Admin --> CU07
    Sistema --> CU08
```

## 2. Actores

| Actor | Descripción |
|---|---|
| Cliente | Persona que reserva una cita. No necesita cuenta |
| Administrador | Persona del negocio que revisa y gestiona la agenda |
| Sistema | Procesos automáticos: avisos y tareas programadas |

## 3. Especificación

### CU01 · Consultar disponibilidad

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Precondición | Ninguna |
| Flujo normal | 1. El cliente elige una fecha. 2. El sistema muestra los bloques libres. |
| Alternativos | A1. No hay bloques libres: el sistema lo informa y sugiere otra fecha. A2. Fecha bloqueada o pasada: no se muestran horas. |
| Postcondición | El cliente ve las horas disponibles |

### CU02 · Agendar cita

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Precondición | Existe al menos un bloque libre |
| Flujo normal | 1. El cliente elige fecha y hora. 2. Ingresa nombre, teléfono y correo, y acepta los avisos. 3. El sistema vuelve a validar el bloque. 4. Guarda la cita. 5. Muestra la confirmación y envía el correo. 6. El sistema programa los recordatorios. |
| Alternativos | A1. El bloque se ocupó mientras el cliente completaba el formulario: se informa y se ofrecen otras horas. A2. Datos inválidos: se muestran los errores. A3. Falla el correo: la cita queda guardada y el error se registra. |
| Postcondición | Cita en estado `confirmada` |

### CU03 · Cancelar cita

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Precondición | Tiene el enlace personal de su cita y está dentro del plazo permitido |
| Flujo normal | 1. Abre el enlace. 2. Elige cancelar y confirma. 3. El sistema cambia el estado a `cancelada`. 4. Se libera el bloque y se anulan los recordatorios. |
| Alternativos | A1. Fuera de plazo: se informa que debe contactar al negocio. A2. Enlace inválido: mensaje de error. |
| Postcondición | Cita `cancelada` |

### CU04 · Reagendar cita

| Campo | Detalle |
|---|---|
| Actor | Cliente |
| Precondición | Igual que CU03 |
| Flujo normal | 1. Abre el enlace. 2. Elige reagendar y selecciona nueva fecha y hora. 3. El sistema valida el nuevo bloque. 4. Actualiza la cita, libera el bloque anterior y reprograma los recordatorios. |
| Alternativos | A1. El nuevo bloque está ocupado: se ofrecen otros. |
| Postcondición | Cita `confirmada` en el nuevo horario |

### CU05 · Iniciar sesión

| Campo | Detalle |
|---|---|
| Actor | Administrador |
| Precondición | Tiene una cuenta creada |
| Flujo normal | 1. Ingresa correo y contraseña. 2. El sistema valida las credenciales. 3. Lo lleva al panel. |
| Alternativos | A1. Credenciales incorrectas: mensaje de error. A2. Intenta entrar al panel sin sesión: se redirige al inicio de sesión. |
| Postcondición | Sesión iniciada |

### CU06 · Ver citas en el panel

| Campo | Detalle |
|---|---|
| Actor | Administrador |
| Precondición | Sesión iniciada |
| Flujo normal | 1. Abre el panel. 2. El sistema lista las citas del día y próximas. 3. Cuando se crea o cambia una cita, la lista se actualiza sola. 4. Puede ver el estado de los avisos. |
| Alternativos | A1. Se pierde la conexión en tiempo real: se muestra un aviso y se puede recargar. |
| Postcondición | El administrador ve la agenda actualizada |

### CU07 · Gestionar citas y horarios

| Campo | Detalle |
|---|---|
| Actor | Administrador |
| Precondición | Sesión iniciada |
| Flujo normal | 1. Selecciona una cita. 2. Elige cancelar o reagendar. 3. El sistema valida y guarda. 4. Opcionalmente configura horarios de atención o bloquea fechas. |
| Alternativos | A1. El nuevo bloque está ocupado: se informa. |
| Postcondición | Agenda actualizada |

### CU08 · Enviar avisos

| Campo | Detalle |
|---|---|
| Actor | Sistema |
| Precondición | Existe una cita `confirmada` y el cliente aceptó los avisos |
| Flujo normal | 1. La tarea programada busca citas que están a 24 h o 2 h. 2. Envía el WhatsApp. 3. Registra el resultado en `notificaciones`. |
| Alternativos | A1. Falla el envío: se registra como fallido. A2. La cita fue cancelada: no se envía. A3. Ya se envió ese aviso: no se repite. |
| Postcondición | Aviso registrado |
