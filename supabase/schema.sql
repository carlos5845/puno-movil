-- ============================================================================
-- PunoMóvil — Esquema de base de datos Supabase (PostgreSQL sin PostGIS)
-- Coordenadas almacenadas como double precision (lat/lng) y jsonb para path.
-- ============================================================================

create table if not exists public.cities (
  id text primary key,
  slug text not null unique,
  name text not null,
  lat double precision not null,
  lng double precision not null
);

create table if not exists public.companies (
  id text primary key,
  slug text not null unique,
  name text not null,
  city_slug text not null references public.cities(slug) on update cascade,
  phone text
);

create table if not exists public.routes (
  id text primary key,
  slug text not null,
  code text not null,
  name text not null,
  city_slug text not null references public.cities(slug) on update cascade,
  company_id text not null references public.companies(id) on delete restrict,
  type text not null check (type in ('urbano', 'interurbano', 'interprovincial', 'lacustre')),
  color text not null,
  fare numeric(6, 2) not null,
  path jsonb not null default '[]'::jsonb,
  frequency_min integer not null default 10,
  schedule text not null,
  unique (city_slug, slug)
);

create table if not exists public.stops (
  id text primary key,
  route_id text not null references public.routes(id) on delete cascade,
  name text not null,
  lat double precision not null,
  lng double precision not null,
  stop_order integer not null
);

create table if not exists public.drivers (
  id text primary key,
  name text not null,
  company_id text not null references public.companies(id) on delete restrict,
  license_number text not null unique,
  photo_url text
);

create table if not exists public.vehicles (
  id text primary key,
  code text not null unique,
  plate text not null unique,
  route_id text not null references public.routes(id) on delete restrict,
  company_id text not null references public.companies(id) on delete restrict,
  driver_id text not null references public.drivers(id) on delete restrict,
  capacity integer not null default 20
);

create table if not exists public.ratings (
  id text primary key,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  driver_id text not null references public.drivers(id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.passenger_reports (
  id text primary key,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  driver_id text not null references public.drivers(id) on delete cascade,
  category text not null check (category in (
    'maltrato',
    'conduccion_peligrosa',
    'cobro_indebido',
    'incumplimiento_ruta',
    'acoso',
    'otro'
  )),
  severity text not null check (severity in ('baja', 'media', 'alta', 'critica')),
  description text not null,
  photo_url text,
  status text not null default 'pendiente' check (status in ('pendiente', 'en_atencion', 'resuelto', 'descartado')),
  ai jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.lost_items (
  id text primary key,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  description text not null,
  photo_url text,
  contact text not null,
  status text not null default 'pendiente' check (status in ('pendiente', 'encontrado', 'en_coordinacion', 'devuelto')),
  created_at timestamptz not null default now()
);

create table if not exists public.incidents (
  id text primary key,
  vehicle_id text references public.vehicles(id) on delete set null,
  driver_id text references public.drivers(id) on delete set null,
  route_id text references public.routes(id) on delete set null,
  type text not null check (type in (
    'accidente',
    'falla_mecanica',
    'congestion',
    'bloqueo',
    'seguridad',
    'clima',
    'otro'
  )),
  description text not null,
  photo_url text,
  lat double precision not null,
  lng double precision not null,
  severity text not null check (severity in ('baja', 'media', 'alta', 'critica')),
  status text not null default 'reportado' check (status in ('reportado', 'en_atencion', 'resuelto')),
  source text not null default 'conductor' check (source in ('conductor', 'admin', 'ia')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Índices en created_at y status (y llaves frecuentes de consulta)
-- ============================================================================
create index if not exists idx_stops_route_order on public.stops (route_id, stop_order);
create index if not exists idx_ratings_created_at on public.ratings (created_at desc);
create index if not exists idx_passenger_reports_created_at on public.passenger_reports (created_at desc);
create index if not exists idx_passenger_reports_status on public.passenger_reports (status);
create index if not exists idx_lost_items_created_at on public.lost_items (created_at desc);
create index if not exists idx_lost_items_status on public.lost_items (status);
create index if not exists idx_incidents_created_at on public.incidents (created_at desc);
create index if not exists idx_incidents_status on public.incidents (status);

-- ============================================================================
-- Row Level Security (RLS)
-- AVISO DEMO: Políticas abiertas para el rol anon exclusivamente para demo
-- del concurso. En producción restringir por usuario/rol autenticado.
-- ============================================================================
alter table public.cities enable row level security;
alter table public.companies enable row level security;
alter table public.routes enable row level security;
alter table public.stops enable row level security;
alter table public.drivers enable row level security;
alter table public.vehicles enable row level security;
alter table public.ratings enable row level security;
alter table public.passenger_reports enable row level security;
alter table public.lost_items enable row level security;
alter table public.incidents enable row level security;

create policy "demo_anon_all_cities" on public.cities for all to anon using (true) with check (true);
create policy "demo_anon_all_companies" on public.companies for all to anon using (true) with check (true);
create policy "demo_anon_all_routes" on public.routes for all to anon using (true) with check (true);
create policy "demo_anon_all_stops" on public.stops for all to anon using (true) with check (true);
create policy "demo_anon_all_drivers" on public.drivers for all to anon using (true) with check (true);
create policy "demo_anon_all_vehicles" on public.vehicles for all to anon using (true) with check (true);
create policy "demo_anon_all_ratings" on public.ratings for all to anon using (true) with check (true);
create policy "demo_anon_all_passenger_reports" on public.passenger_reports for all to anon using (true) with check (true);
create policy "demo_anon_all_lost_items" on public.lost_items for all to anon using (true) with check (true);
create policy "demo_anon_all_incidents" on public.incidents for all to anon using (true) with check (true);

-- ============================================================================
-- Realtime para alertas e incidentes (M7)
-- ============================================================================
alter publication supabase_realtime add table public.incidents;
