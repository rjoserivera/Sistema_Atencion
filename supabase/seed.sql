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

-- Bloqueos de ejemplo
insert into public.bloqueos (fecha, motivo)
values
  ('2026-12-25', 'Navidad'),
  ('2027-01-01', 'Año Nuevo')
on conflict (fecha) do nothing;
