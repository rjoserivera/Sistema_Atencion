-- Ajustes al schema inicial
-- Aprobado por el equipo el 19 dic 2026

-- 1. Evitar clientes duplicados por teléfono
create unique index if not exists clientes_telefono_uniq
  on public.clientes (telefono);

-- 2. Registrar cancelaciones en citas
alter table public.citas
  add column if not exists motivo_cancelacion text,
  add column if not exists cancelada_en       timestamptz;

-- 3. Contador de reintentos en notificaciones
alter table public.notificaciones
  add column if not exists intentos int not null default 0;
