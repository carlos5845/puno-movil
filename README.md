# 🚌 PunoMóvil

Plataforma web inteligente de transporte público para toda la **región Puno (Perú)** — cubre transporte **urbano, interurbano, interprovincial y lacustre** (Puno, Juliaca, Ilave, Desaguadero y Lago Titicaca).

> **Aviso:** Las empresas, conductores, unidades, tarifas y eventos incluidos son **datos referenciales de demostración**.

---

## Funcionalidades principales

- **M1 · Mapa y monitoreo 2D (`src/features/map`)**: MapLibre GL JS + Turf.js con rutas coloreadas, paraderos, vehículos simulados con rotación por rumbo e interpolación fluida, semáforo regional de vías (`libre` / `riesgo` / `bloqueada`), detención ante bloqueos a ≤ 300 m, cálculo de ETA y capa de mapa de calor nativa.
- **M2 · Pasajero (`src/features/passenger`)**: Mapa full-screen, buscador de rutas directas (≤ 400 m) y con 1 transbordo (≤ 300 m), geolocalización, escáner QR + ingreso manual de unidad, calificaciones, reportes anónimos con foto y clasificación IA, objetos olvidados con seguimiento y enlace de **Viaje seguro** (`/viaje/[token]`) para compartir por WhatsApp.
- **M3 · SEO y páginas públicas (`src/features/seo`, `src/app/(public)`)**: Páginas renderizadas en servidor para cada ciudad (`/rutas/[ciudad]`), ruta (`/rutas/[ciudad]/[linea]`), empresa (`/empresas/[slug]`) y alertas (`/alertas`), con `generateStaticParams`, JSON-LD (`BusTrip`, `BoatTrip`, `BreadcrumbList`, `FAQPage`, `Organization`), preguntas frecuentes dinámicas, imágenes Open Graph (`next/og`), `sitemap.xml` y `robots.txt`.
- **M4 · Conductor (`src/features/driver`)**: Selección de unidad persistida, botón principal enorme (≥ 76 px), 4 alertas rápidas en 1 toque, formulario por voz + IA + GPS/mini mapa, **Modo conducción** de alto contraste y gestión de objetos olvidados por estados.
- **M5 · Admin y analítica (`src/features/admin`)**: Filtros globales (ciudad, empresa, 24 h / 72 h / 7 días), 5 KPIs, bandeja unificada con TanStack Table + exportación CSV + panel lateral con cambio de estado, mapa de calor, 4 gráficos Recharts con conclusiones automáticas y ranking de empresas y conductores.
- **M6 · IA y tiempo real (`src/features/ai`, `src/features/realtime`)**: Endpoint `POST /api/ai/clasificar` (Gemini o Claude con timeout de 8 s, rate limit por IP, validación Zod y respaldo por reglas locales), dictado por voz (`Web Speech API` `es-PE`), y alertas en vivo vía **Supabase Realtime** + **`BroadcastChannel`** local.

---

## Stack tecnológico

- **Framework**: Next.js `16.4.6` (App Router, Turbopack, Cache Components), React `19.3.0`, TypeScript `5.9.3` estricto
- **UI**: Tailwind CSS v4, shadcn/ui, Motion, Lucide Icons, Sonner
- **Formularios y validación**: React Hook Form + Zod v4
- **Mapas 2D**: MapLibre GL JS v6, `react-map-gl/maplibre`, OpenFreeMap (respaldo OSM raster), Turf.js
- **Dashboard y QR**: TanStack Table v9, Recharts, `qrcode.react`, `@yudiel/react-qr-scanner`
- **Backend y Realtime**: Supabase (PostgreSQL + Realtime) con respaldo automático en memoria (`src/data/seed.ts`)

---

## Cómo correr el proyecto en local

```bash
cd punomovil
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. Funciona **sin Supabase ni API keys configuradas** (modo demo local con respaldo en memoria, clasificador por reglas y `BroadcastChannel`).

### Conectar Supabase y/o IA (opcional)
1. Copia `.env.example` a `.env.local`:
   ```env
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_publishable_o_anon_key
   AI_PROVIDER=google
   AI_MODEL=gemini-2.5-flash
   AI_API_KEY=
   ```
2. Aplica el esquema y datos semilla usando Supabase CLI (`supabase/migrations/`) o ejecutando `supabase/schema.sql` y `supabase/seed.sql` en el SQL Editor de Supabase.

### Despliegue en Vercel
1. Importa el repositorio en Vercel y define **Root Directory** = `punomovil` (si el repo raíz es `punomovil`, dejar en `.`).
2. Configura `NEXT_PUBLIC_SITE_URL` con tu dominio de producción y, opcionalmente, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `AI_PROVIDER`, `AI_MODEL` y `AI_API_KEY`.
3. Validación local antes de desplegar:
   ```bash
   pnpm lint
   pnpm exec tsc --noEmit
   pnpm build
   ```

---

## Documentación adicional
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Arquitectura técnica, contrato de tipos y capa de datos.
- [`DEMO.md`](./DEMO.md) — Guion paso a paso de 3 minutos para el jurado y planes B.
- [`REQUESTS.md`](./REQUESTS.md) — Registro de integraciones entre módulos.

---

## Metodología de Vibe Coding, IA y Skills utilizadas

### 1. IA utilizada
- **Asistente agéntico de desarrollo**: **Google Antigravity** (con modelo **Gemini**) ejecutando el ciclo completo: análisis de plan general, arquitectura del núcleo M0, implementación incremental por módulos (M1–M7), configuración y migración de Supabase CLI, pruebas QA (`lint`, `tsc`, `build` y smoke tests HTTP) y control de versiones en Git.
- **IA integrada dentro de la aplicación (M6)**:
  - Endpoint servidor [`src/app/api/ai/clasificar/route.ts`](./src/app/api/ai/clasificar/route.ts) compatible con **Google Gemini** (`AI_PROVIDER=google`) o **Anthropic Claude** (`AI_PROVIDER=anthropic`), con validación estructurada **Zod**, timeout de 8 s y límite de 20 req/min por IP.
  - **Plan B offline**: clasificador determinístico por reglas ponderadas en [`src/features/ai/lib/rules.ts`](./src/features/ai/lib/rules.ts) adaptado a la jerga del transporte en Puno.
  - **Voz a texto**: `Web Speech API` (`es-PE`) en [`src/features/ai/useSpeechToText.ts`](./src/features/ai/useSpeechToText.ts) con hoja de ruta para quechua y aimara.

### 2. Skills, herramientas y prácticas aplicadas
- **Arquitectura multi-agente sin conflictos**: separación estricta por dominio en `src/features/{map,passenger,seo,driver,admin,ai,realtime}/` con contrato único en `src/lib/types.ts`, esquemas en `src/lib/schemas.ts` y repositorio único en `src/lib/data/` + Server Actions (`src/lib/data/actions.ts`).
- **Base de datos y migraciones**: Supabase PostgreSQL + Realtime (`incidents`) gestionado con **Supabase CLI** (`supabase/migrations/20261127000000_init_punomovil.sql`, `supabase/config.toml`, `supabase/seed.sql`) y respaldo automático en memoria (`globalThis`) cuando no hay credenciales.
- **SEO técnico en Next.js 16**: `Cache Components` (`"use cache"` + `cacheLife`), `generateStaticParams`, `generateMetadata`, JSON-LD (`BusTrip`, `BoatTrip`, `BreadcrumbList`, `FAQPage`, `Organization`), imágenes Open Graph dinámicas (`next/og`), `sitemap.ts` y `robots.ts`.
- **Verificación continua**: en cada módulo se validó `pnpm lint`, `tsc --noEmit`, `pnpm build` (37/37 rutas) y verificación HTTP en vivo contra el servidor de producción antes de hacer commit y push.

### 3. Historial de prompts ejecutados

| Fase | Documento de prompt | Alcance implementado | Commit |
| :--- | :--- | :--- | :--- |
| **Plan** | [`docs/00_PunoMovil_Plan_General (1).md`](./docs/00_PunoMovil_Plan_General%20(1).md) | Análisis del plan maestro regional, arquitectura y planes B | `79e6e77` |
| **P0 · M0** | Prompt inicial (Núcleo) | Next.js 16.4.6, shadcn/ui, `types.ts`, `lib/data/*`, `seed.ts`, `schema.sql`, `seed.sql`, landing y `ARCHITECTURE.md` | `79e6e77` |
| **P1 · M1** | [`docs/P1_Mapa_y_Monitoreo.md`](./docs/P1_Mapa_y_Monitoreo.md) | `RegionMap` 2D (MapLibre + OpenFreeMap + fallback OSM), `useSimulatedVehicles`, `computeRoadStatus`, `estimateEtaMinutes`, `RoadStatusLegend`, `/dev/mapa` y migración Supabase CLI | `2b80e3c` |
| **P2 · M2** | [`docs/P2_Pasajero.md`](./docs/P2_Pasajero.md) | `PassengerView`, `RouteSearch` (directas y 1 transbordo), `ScanUnitDialog` (QR + manual + 4 acciones), Server Actions y `/viaje/[token]` | `39f49cb` |
| **P3 · M3** | [`docs/P3_SEO_Paginas_Publicas.md`](./docs/P3_SEO_Paginas_Publicas.md) | Páginas SSR/SSG `/rutas/[ciudad]`, `/rutas/[ciudad]/[linea]` (+ `opengraph-image.tsx`), `/empresas/[slug]`, `/alertas`, JSON-LD y `sitemap.ts` | `afd86ac` |
| **P4 · M4** | [`docs/P4_Conductor.md`](./docs/P4_Conductor.md) | `DriverView`, selección de unidad persistida, 4 alertas rápidas en 1 toque, `IncidentReportForm` con voz/IA/GPS, modo conducción y objetos olvidados | `642d235` |
| **P5 · M5** | [`docs/P5_Admin_y_Analitica.md`](./docs/P5_Admin_y_Analitica.md) | `AdminDashboard`, filtros globales, 5 KPIs, bandeja TanStack Table + CSV + panel lateral, mapa de calor, 4 gráficos Recharts con conclusiones y rankings | `d862ae9` |
| **P6 · M6** | [`docs/P6_IA_y_Tiempo_Real.md`](./docs/P6_IA_y_Tiempo_Real.md) | `POST /api/ai/clasificar` (LLM + reglas + rate limit), `useSpeechToText`, `VoiceInputButton`, Supabase Realtime + `BroadcastChannel`, `LiveIndicator` y `/dev/tiempo-real` | `9c28db8` |
| **P7 · M7** | [`docs/P7_Integracion_QA_y_Demo.md`](./docs/P7_Integracion_QA_y_Demo.md) | Integración final, QA en vivo, `not-found.tsx`, `error.tsx`, `/dev/qr` imprimible, botón "Reiniciar demo" local, `DEMO.md` y `README.md` | `0f79e33` |
