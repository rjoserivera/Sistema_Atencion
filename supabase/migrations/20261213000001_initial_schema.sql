-- Migración inicial del Sistema de Agendamiento de Citas
-- Basado en docs/05-modelo-datos.md

-- Extensión para generar UUIDs
create extension if not exists pgcrypto;

-- 1. Tabla de clientes
create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text not null,
  correo text not null,
  acepta_avisos boolean not null default false,
  creado_en timestamptz not null default now()
);

-- 2. Tabla de citas
create table if not exists public.citas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete restrict,
  inicio timestamptz not null,
  fin timestamptz not null,
  estado text not null default 'confirmada'
    check (estado in ('confirmada', 'cancelada', 'atendida')),
  token_gestion uuid not null unique default gen_random_uuid(),
  creada_en timestamptz not null default now(),
  constraint citas_fin_mayor_inicio check (fin > inicio)
);

-- Regla anti doble reserva: impide dos citas activas en el mismo bloque
create unique index if not exists citas_inicio_activa
  on public.citas (inicio)
  where estado <> 'cancelada';

create index if not exists citas_cliente_id_idx on public.citas (cliente_id);
create index if not exists citas_estado_inicio_idx on public.citas (estado, inicio);

-- 3. Tabla de notificaciones
create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  cita_id uuid not null references public.citas(id) on delete cascade,
  tipo text not null
    check (tipo in ('confirmacion', 'recordatorio_24h', 'recordatorio_2h')),
  canal text not null
    check (canal in ('correo', 'whatsapp')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'enviado', 'fallido')),
  detalle_error text,
  enviada_en timestamptz
);

-- Evita enviar el mismo aviso dos veces por el mismo canal
create unique index if not exists notificaciones_unicas_por_cita
  on public.notificaciones (cita_id, tipo, canal);

-- 4. Tabla de horarios de atención
create table if not exists public.horarios (
  id uuid primary key default gen_random_uuid(),
  dia_semana int not null unique check (dia_semana between 0 and 6),
  hora_apertura time not null,
  hora_cierre time not null,
  duracion_minutos int not null default 30 check (duracion_minutos > 0),
  constraint horarios_cierre_mayor_apertura check (hora_cierre > hora_apertura)
);

-- 5. Tabla de bloqueos (feriados / vacaciones)
create table if not exists public.bloqueos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null unique,
  motivo text
);

-- ============================================================================
-- Seguridad (Row Level Security)
-- ============================================================================
alter table public.clientes enable row level security;
alter table public.citas enable row level security;
alter table public.notificaciones enable row level security;
alter table public.horarios enable row level security;
alter table public.bloqueos enable row level security;

-- Horarios y bloqueos: lectura pública para calcular disponibilidad
create policy "Lectura pública de horarios"
  on public.horarios for select
  to anon, authenticated
  using (true);

create policy "Lectura pública de bloqueos"
  on public.bloqueos for select
  to anon, authenticated
  using (true);

-- Administrador autenticado: acceso completo
create policy "Admin gestiona clientes"
  on public.clientes for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin gestiona citas"
  on public.citas for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin lee notificaciones"
  on public.notificaciones for select
  to authenticated
  using (true);

create policy "Admin gestiona horarios"
  on public.horarios for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin gestiona bloqueos"
  on public.bloqueos for all
  to authenticated
  using (true)
  with check (true);
