-- Datos iniciales de prueba (seed)
-- Ejecutar después de la migración inicial

-- Horarios de lunes (1) a viernes (5), de 09:00 a 18:00, bloques de 30 min
insert into public.horarios (dia_semana, hora_apertura, hora_cierre, duracion_minutos)
values
  (1, '09:00', '18:00', 30),
  (2, '09:00', '18:00', 30),
  (3, '09:00', '18:00', 30),
  (4, '09:00', '18:00', 30),
  (5, '09:00', '18:00', 30)
on conflict (dia_semana) do nothing;

-- Feriados Chile 19 dic 2026 – 31 ago 2027
-- Fuente: api.boostr.cl (2026) + cálculo propio (2027, API aún sin datos del año)
-- Semana Santa 2027 calculada con algoritmo gregoriano: Pascua = 28 mar 2027
-- ⚠ Verificar con api.boostr.cl/holidays.json?year=2027 cuando esté disponible
insert into public.bloqueos (fecha, motivo)
values
  -- 2026 (desde hoy)
  ('2026-12-25', 'Navidad'),

  -- 2027 enero–agosto
  ('2027-01-01', 'Año Nuevo'),
  ('2027-03-26', 'Viernes Santo'),
  ('2027-03-27', 'Sábado Santo'),
  ('2027-05-01', 'Día Nacional del Trabajo'),
  ('2027-05-21', 'Día de las Glorias Navales'),
  ('2027-06-21', 'Día Nacional de los Pueblos Indígenas'),
  ('2027-06-29', 'San Pedro y San Pablo'),
  ('2027-07-16', 'Día de la Virgen del Carmen'),
  ('2027-08-15', 'Asunción de la Virgen')
on conflict (fecha) do nothing;
