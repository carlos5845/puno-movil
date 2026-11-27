-- Agrega soporte de foto de evidencia para incidentes reportados por conductores
alter table public.incidents
  add column if not exists photo_url text;
