# Brechas en el schema de base de datos

Revisión realizada el 17 dic 2026 cruzando `supabase/migrations/20261213000001_initial_schema.sql` contra los requisitos del documento [02 · Requisitos](../02-requisitos.md) y el modelo de datos [05 · Modelo entidad-relación](../05-modelo-datos.md).

> **Archivo compartido:** cualquier cambio en las migraciones afecta a todos los integrantes. Coordinar antes de aplicar.

---

## 1. Sin restricción UNIQUE en `clientes.telefono`

### Qué falta

```sql
create unique index clientes_telefono_uniq
  on public.clientes (telefono);
```

### Justificación

`POST /api/citas` identifica al cliente por teléfono: si ya existe, reutiliza la fila; si no, la crea. Sin un índice único, dos reservas enviadas al mismo tiempo desde el mismo número podrían superar la comprobación `SELECT` antes de que alguna de las dos haga el `INSERT`, y crear dos filas de cliente duplicadas para la misma persona.

El índice único traslada la garantía a la base de datos, que resuelve la carrera atómica con un error `23505` manejable, en lugar de silencio y datos corruptos.

**Requisito relacionado:** RF02 (el sistema guarda los datos del cliente), RNF07 (la base de datos garantiza la integridad aunque dos personas actúen a la vez).

**Responsable sugerido:** quien toque la migración primero. Avisar al grupo porque altera la tabla `clientes`.

---

## 2. `citas` no guarda el motivo ni la fecha de cancelación

### Qué falta

```sql
alter table public.citas
  add column if not exists motivo_cancelacion text,
  add column if not exists cancelada_en       timestamptz;
```

### Justificación

RF08 permite al cliente cancelar su cita con el enlace personal. RF09 permite al administrador cancelar cualquier cita desde el panel. En ambos casos la cita pasa a `estado = 'cancelada'`, pero el schema actual no registra cuándo ni por qué.

Sin `cancelada_en`, el panel (RF07, B) no puede ordenar ni filtrar cancelaciones por fecha. Sin `motivo_cancelacion`, ni el administrador ni el sistema de avisos (D) pueden actuar distinto según si fue el cliente o el admin quien canceló.

Además, RN06 dice que no se envían recordatorios de citas canceladas: saber `cancelada_en` permite a la tarea programada de D ignorar citas canceladas recientemente sin consultar el estado en cada ciclo.

**Requisito relacionado:** RF08, RF09, RF10, RN06.

**Responsable sugerido:** C (implementa cancelar y reagendar). Avisar al grupo.

---

## 3. `notificaciones` no registra el número de intentos

### Qué falta

```sql
alter table public.notificaciones
  add column if not exists intentos int not null default 0;
```

### Justificación

RNF08 exige que si un envío falla, se registre y no se caiga el sistema. Con el schema actual se guarda que falló (`estado = 'fallido'`) y el mensaje de error (`detalle_error`), pero no cuántas veces se intentó.

Sin `intentos`, una tarea de reintento automático no puede distinguir entre una notificación que falló una vez (vale la pena reintentar) y una que falló diez veces seguidas (hay que descartar o escalar). Esto hace imposible implementar un límite de reintentos sin lógica extra fuera de la base de datos.

**Requisito relacionado:** RNF08.

**Responsable sugerido:** D (implementa el sistema de avisos). Puede incorporarlo cuando cree la lógica de envío; no es urgente hasta entonces.

---

## 4. Sin vínculo entre cita reagendada y cita original (punto a decidir)

### Qué faltaría

```sql
alter table public.citas
  add column if not exists reagendada_desde uuid
    references public.citas(id) on delete set null;
```

### Justificación

RF08 permite reagendar. La implementación natural es:

1. Marcar la cita original como `cancelada`.
2. Crear una nueva cita con la nueva fecha/hora.

Con el schema actual ambas quedan desconectadas: no hay forma de saber que la nueva reemplazó a la antigua. Esto impide mostrar en el panel (B) un historial de reagendamientos, y dificulta a D evitar enviar el recordatorio de la cita vieja si el reagendamiento ocurre poco antes.

**Esta columna es opcional:** si el equipo no necesita trazabilidad de reagendamientos, puede omitirse. Se incluye aquí para que se decida de forma explícita antes de implementar RF08.

**Requisito relacionado:** RF08, RF07 (panel con historial).

**Responsable sugerido:** C junto con B, para acordar qué muestra el panel antes de crear la columna.

---

## Resumen y prioridades

| # | Tabla afectada | Cambio | Urgencia | Responsable |
|---|---|---|---|---|
| 1 | `clientes` | Índice UNIQUE en `telefono` | **Alta** — afecta integridad desde ya | A o quien aplique primero |
| 2 | `citas` | Columnas `motivo_cancelacion` y `cancelada_en` | **Media** — necesaria antes de que C implemente RF08 | C |
| 3 | `notificaciones` | Columna `intentos` | **Media** — necesaria antes de que D implemente reintentos | D |
| 4 | `citas` | Columna `reagendada_desde` | **Baja / opcional** — decidir con el equipo | C + B |

## Pasos para aplicar

1. Crear una nueva migración en `supabase/migrations/` con la fecha del día, por ejemplo `20261221000001_ajustes_schema.sql`.
2. Incluir solo los `ALTER TABLE` y `CREATE INDEX` acordados.
3. Avisar en el canal del grupo antes de hacer push.
4. Actualizar el documento [05 · Modelo entidad-relación](../05-modelo-datos.md) con los nuevos campos.
