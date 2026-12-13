# 05 · Modelo entidad-relación y diccionario de datos

## 1. Diagrama

```mermaid
erDiagram
    CLIENTES ||--o{ CITAS : agenda
    CITAS ||--o{ NOTIFICACIONES : genera
    CLIENTES {
        uuid id PK
        text nombre
        text telefono
        text correo
        boolean acepta_avisos
        timestamptz creado_en
    }
    CITAS {
        uuid id PK
        uuid cliente_id FK
        timestamptz inicio
        timestamptz fin
        text estado
        uuid token_gestion
        timestamptz creada_en
    }
    NOTIFICACIONES {
        uuid id PK
        uuid cita_id FK
        text tipo
        text canal
        text estado
        text detalle_error
        timestamptz enviada_en
    }
    HORARIOS {
        uuid id PK
        int dia_semana
        time hora_apertura
        time hora_cierre
        int duracion_minutos
    }
    BLOQUEOS {
        uuid id PK
        date fecha
        text motivo
    }
```

`horarios` y `bloqueos` no se relacionan con las otras tablas: se consultan para calcular las horas disponibles. El administrador se maneja con **Supabase Auth**, sin tabla propia.

## 2. Diccionario de datos

### clientes

| Campo | Tipo | Nulo | Restricción | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK | Identificador |
| nombre | text | No | | Nombre completo |
| telefono | text | No | Formato internacional | Número para WhatsApp |
| correo | text | No | Formato de correo | Correo para confirmaciones |
| acepta_avisos | boolean | No | Por defecto `false` | Consentimiento para recibir avisos |
| creado_en | timestamptz | No | Por defecto `now()` | Fecha de registro |

### citas

| Campo | Tipo | Nulo | Restricción | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK | Identificador |
| cliente_id | uuid | No | FK → clientes.id | Quién reservó |
| inicio | timestamptz | No | | Inicio del bloque |
| fin | timestamptz | No | `fin > inicio` | Fin del bloque |
| estado | text | No | `confirmada`, `cancelada` o `atendida` | Estado actual |
| token_gestion | uuid | No | Único | Código del enlace personal para cancelar o reagendar |
| creada_en | timestamptz | No | Por defecto `now()` | Fecha de creación |

**Regla anti doble reserva:** índice único parcial sobre `inicio` para las citas que no están canceladas.

```sql
create unique index citas_inicio_activa
  on citas (inicio)
  where estado <> 'cancelada';
```

### notificaciones

| Campo | Tipo | Nulo | Restricción | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK | Identificador |
| cita_id | uuid | No | FK → citas.id | Cita asociada |
| tipo | text | No | `confirmacion`, `recordatorio_24h`, `recordatorio_2h` | Qué aviso es |
| canal | text | No | `correo` o `whatsapp` | Medio de envío |
| estado | text | No | `pendiente`, `enviado` o `fallido` | Resultado |
| detalle_error | text | Sí | | Motivo si falló |
| enviada_en | timestamptz | Sí | | Momento del envío |

Un índice único sobre (`cita_id`, `tipo`, `canal`) evita enviar el mismo aviso dos veces.

### horarios

| Campo | Tipo | Nulo | Restricción | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK | Identificador |
| dia_semana | int | No | 0 a 6 | Día de la semana |
| hora_apertura | time | No | | Inicio de atención |
| hora_cierre | time | No | `> hora_apertura` | Fin de atención |
| duracion_minutos | int | No | Por defecto 30 | Duración de cada cita |

### bloqueos

| Campo | Tipo | Nulo | Restricción | Descripción |
|---|---|---|---|---|
| id | uuid | No | PK | Identificador |
| fecha | date | No | Única | Día sin atención |
| motivo | text | Sí | | Feriado, vacaciones, etc. |

## 3. Seguridad de los datos (RLS)

| Tabla | Cliente (sin cuenta) | Administrador |
|---|---|---|
| clientes | Solo crea desde el servidor | Lee y edita |
| citas | Solo crea y gestiona con su `token_gestion`, desde el servidor | Lee y edita todo |
| notificaciones | Sin acceso | Solo lectura |
| horarios y bloqueos | Lectura | Lee y edita |

Las operaciones del cliente pasan por la API de Next.js, que usa la clave de servicio. Esa clave **nunca** se expone al navegador.
