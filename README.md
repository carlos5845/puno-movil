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
