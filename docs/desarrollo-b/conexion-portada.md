# Conexión de la pantalla principal (`/`) con Supabase

Documentación de la integración de datos reales en la portada pública ([src/app/page.tsx](../../src/app/page.tsx)), manteniendo el cumplimiento de **RNF03** y la **Ley 21.719**.

| Campo | Detalle |
|---|---|
| Rama | `fredyc/26-12-2026/inicio-conexion-db` (creada desde `Release/18-12-2026`) |
| Endpoint | `GET /api/resumen-publico` (`src/app/api/resumen-publico/route.ts`) |
| Contrato compartido | `src/lib/resumen-publico.ts` |
| Componente conectado | `src/components/LivePanel.tsx` |

---

## 1. Arquitectura y resguardo de privacidad (`RNF03`)

```mermaid
flowchart LR
    Home["LivePanel.tsx ('use client')"] -->|"fetch /api/resumen-publico"| API["GET /api/resumen-publico (Servidor)"]
    API -->|"horarios + bloqueos + solo inicio/estado de citas"| DB[(Supabase PostgreSQL)]
    API -->|"JSON anónimo (conteos y bloques)"| Home
```

- **Por qué no se consulta `citas` desde el navegador:** las políticas RLS bloquean el acceso anónimo (`anon`) sobre `clientes`, `citas` y `notificaciones`.
- **Qué datos lee el servidor:**
  1. `horarios`: `dia_semana`, `hora_apertura`, `hora_cierre`, `duracion_minutos`.
  2. `bloqueos`: `fecha`, `motivo` (para hoy y los próximos 14 días).
  3. `citas`: **únicamente** `inicio` y `estado` (`confirmada` / `atendida`) dentro del día consultado en `America/Santiago`. No se consulta `cliente_id`, `clientes`, `token_gestion` ni `notificaciones`.
- **Qué recibe el cliente:** conteos agregados (`totalBloques`, `disponibles`, `ocupados`, `atendidas`, `pasados`), la `proximaHoraDisponible` y una lista de `{ hora, estado }` con etiquetas anónimas (*Disponible para agendar*, *Bloque reservado*, *Horario atendido*, *Horario finalizado*).

---

## 2. Reglas de negocio aplicadas

- **RN01 / RNF11:** bloques generados según `duracion_minutos` de `horarios` en zona horaria `America/Santiago` usando `src/components/reserva/fechas.ts`.
- **RN02 / RN03:** cuando se muestra el día de hoy (`esHoy = true`), los bloques ya pasados o dentro de las próximas 2 horas (`120` min) se marcan como `pasado` y no se cuentan como disponibles.
- **RN04:** las citas `cancelada` no ocupan bloque.
- **Respaldo para fines de semana y feriados:** si hoy no tiene horario configurado o está en `bloqueos`, el endpoint informa `estadoHoy.abierto = false` con su motivo y busca el próximo día hábil dentro de los siguientes 14 días para mostrar disponibilidad real en la portada.
