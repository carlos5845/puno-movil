# Feature: `map` (Módulo M1 — Mapa 2D)

## Responsabilidad
- Renderizar mapa 2D con **MapLibre GL** (`maplibre-gl` + `react-map-gl/maplibre`).
- Dibujar rutas (`Route.path`, formato GeoJSON `[lng, lat]`), paraderos (`Route.stops`) y alertas/incidentes (`Incident`).
- Simular movimiento de vehículos en tiempo real sobre las rutas usando `@turf/turf`.

## Reglas obligatorias
- **NO usar 3D**, `deck.gl` ni `Three.js`.
- Todo componente que monte el mapa **DEBE** ser `"use client"` e importarse en páginas con `dynamic(() => import(...), { ssr: false })`.
- Usar `react-map-gl/maplibre` (v8.1.3) e importar `maplibre-gl/dist/maplibre-gl.css`.
- Nunca importar Supabase directamente; consumir datos desde `@/lib/data`.
- Respetar convención de coordenadas: `Route.path` usa `[lng, lat]`, mientras `Stop`, `City` e `Incident` usan `{ lat, lng }`.
