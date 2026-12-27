# Desarrollo C · Mockups

Bocetos de las pantallas **M04** (gestión de cita por token) y **M06** (panel administrativo — acciones) tal como quedaron construidas en Etapa 1 y conectadas en Etapa 2.

> Para verlas: `npm run dev` y abrir `http://localhost:3000/cita/[token]` y `http://localhost:3000/admin/panel`.

## 1. Mapa del flujo

```mermaid
flowchart LR
    M03["M03 Confirmación (A)\n/reservar?paso=3"]
    Correo["📧 Correo con enlace (D)"]
    M04["M04 Gestión de cita\n/cita/[token]"]
    M05["M05 Login admin\n/admin/login"]
    M06["M06 Panel de citas\n/admin/panel"]

    M03 -->|token_gestion| Correo
    Correo -->|enlace /cita/token| M04
    M04 -->|Cancelar confirmado| M04C["Estado: cancelada"]
    M04 -->|Reagendar confirmado| M04R["Estado: nueva hora"]
    M05 -->|Login exitoso| M06
    M06 -->|Acción sobre cita| M06U["Estado actualizado en DB"]
```

---

## 2. Reglas de diseño responsive

| Elemento | Celular (< 640 px) | Computador (≥ 640 px) |
|---|---|---|
| M04 tarjeta de cita | Ancho completo, márgenes 16 px | Centrada, máximo 480 px |
| M04 botones Cancelar / Reagendar | Uno debajo del otro, todo el ancho | Dos lado a lado |
| M05 formulario | Ancho completo, márgenes 16 px | Centrado, máximo 400 px |
| M06 tabla | Desplazamiento horizontal | Columnas completas |
| M06 tarjetas resumen | 2 × 2 | 4 en fila |

---

## 3. M04 · Gestión de cita por token

### 3.1 Estado inicial (cita activa)

```
┌──────────────────────────────────────────────┐
│          Gestión de tu cita                  │
│                                              │
│  Nombre Apellido                             │
│  Martes 29 de diciembre, 2026                │
│  10:00 – 10:30                               │
│                                              │
│  Estado:  ● Confirmada                       │
│                                              │
│  ┌──────────────┐  ┌───────────────────────┐ │
│  │  Reagendar   │  │  Cancelar esta cita   │ │
│  └──────────────┘  └───────────────────────┘ │
└──────────────────────────────────────────────┘
```

### 3.2 Estado con RN07 activo (< 2 h para la cita)

Los botones de acción se reemplazan por un aviso:

```
┌──────────────────────────────────────────────┐
│          Gestión de tu cita                  │
│                                              │
│  Nombre Apellido                             │
│  Hoy, 10:00 – 10:30                          │
│                                              │
│  Estado:  ● Confirmada                       │
│                                              │
│  ⚠️  Ya no puedes modificar esta cita.        │
│     Los cambios deben hacerse con al         │
│     menos 2 horas de anticipación.           │
└──────────────────────────────────────────────┘
```

### 3.3 Modal de confirmación de cancelación

```
┌──────────────────────────────────────────────┐
│  Cancelar cita                               │
│                                              │
│  ¿Confirmas cancelar la cita de              │
│  Nombre Apellido el 29 dic a las             │
│  10:00 – 10:30?  El bloque quedará libre.    │
│                                              │
│  ┌────────────┐   ┌───────────────────────┐  │
│  │   Volver   │   │ Confirmar cancelación │  │
│  └────────────┘   └───────────────────────┘  │
└──────────────────────────────────────────────┘
```

### 3.4 Estado: token inválido (404)

```
┌──────────────────────────────────────────────┐
│  No encontramos esta cita                    │
│                                              │
│  El enlace puede estar vencido o ser         │
│  incorrecto. Si necesitas ayuda,             │
│  contáctanos.                                │
└──────────────────────────────────────────────┘
```

### 3.5 Estado: cita ya cancelada

```
┌──────────────────────────────────────────────┐
│  Esta cita ya fue cancelada                  │
│                                              │
│  Nombre Apellido                             │
│  Martes 29 de diciembre, 2026                │
│  10:00 – 10:30                               │
│                                              │
│  Estado:  ○ Cancelada                        │
└──────────────────────────────────────────────┘
```

---

## 4. M05 · Login admin

```
┌──────────────────────────────────────────────┐
│         Acceso administrador                 │
│                                              │
│  Correo electrónico                          │
│  ┌────────────────────────────────────────┐  │
│  │ admin@negocio.cl                       │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  Contraseña                                  │
│  ┌────────────────────────────────────────┐  │
│  │ ••••••••                               │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │           Iniciar sesión               │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

**Estado de error:**
```
  ⚠️  Correo o contraseña incorrectos.
```

---

## 5. M06 · Panel de citas (vista de tabla)

### 5.1 Resumen del día

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Citas de hoy │ │ Confirmadas  │ │  Atendidas   │ │  Canceladas  │
│      5       │ │      3       │ │      1       │ │      1       │
│ Total agend. │ │ Activas      │ │ Completadas  │ │ Blq liberados│
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

### 5.2 Filtros

```
┌────────────────┐ ┌──────────────────┐ ┌──────────────────────────┐
│ Fecha          │ │ Estado           │ │ Buscar cliente           │
│ Hoy (16 dic) ▾ │ │ Todos los est. ▾ │ │ Nombre o teléfono...     │
└────────────────┘ └──────────────────┘ └──────────────────────────┘
  Mostrando N resultados
```

### 5.3 Tabla de citas

```
┌────────────┬──────────────────┬─────────────┬─────────────┬──────────────────┬──────────────────────────────────┐
│ HORA       │ CLIENTE          │ TELÉFONO    │ ESTADO      │ AVISOS           │ ACCIONES                         │
├────────────┼──────────────────┼─────────────┼─────────────┼──────────────────┼──────────────────────────────────┤
│ 10:00–10:30│ Juan Pérez       │ +56912345678│ ● Confirmada│ ✓ Correo: env.  │ [Marcar atendida] [Reagendar]    │
│ 16 dic     │ juan@correo.cl   │             │             │ ⏳ 24h: pend.    │ [Cancelar]                       │
├────────────┼──────────────────┼─────────────┼─────────────┼──────────────────┼──────────────────────────────────┤
│ 11:00–11:30│ Ana Gómez        │ +56987654321│ ● Confirmada│ ✓ Correo: env.  │ [Marcar atendida] [Reagendar]    │
│ 16 dic     │ ana@correo.cl    │             │             │ ✓ 24h: env.     │ [Cancelar]                       │
└────────────┴──────────────────┴─────────────┴─────────────┴──────────────────┴──────────────────────────────────┘
```

### 5.4 Estados de las acciones por cita

| Estado de cita | Acciones disponibles |
|---|---|
| `confirmada` | Marcar atendida · Reagendar · Cancelar |
| `atendida` | Solo lectura ("Horario liberado") |
| `cancelada` | Solo lectura ("Horario liberado") |

### 5.5 Modal de confirmación (Cancelar desde panel)

```
┌──────────────────────────────────────────────┐
│  Cancelar cita                               │
│                                              │
│  ¿Confirmas cancelar la cita de              │
│  Juan Pérez el 16 dic a las                  │
│  10:00 – 10:30?  El bloque quedará libre.    │
│                                              │
│  ┌────────────┐   ┌───────────────────────┐  │
│  │   Volver   │   │ Confirmar cancelación │  │
│  └────────────┘   └───────────────────────┘  │
└──────────────────────────────────────────────┘
```
