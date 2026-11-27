# Arquitectura — PunoMóvil (Núcleo M0)

## 1. Propósito
**PunoMóvil** es una plataforma web de transporte público para toda la región **Puno (Perú)** que abarca transporte **urbano, interurbano, interprovincial y lacustre**.

El núcleo **M0** entrega la base técnica, el contrato de tipos, la capa de datos con respaldo automático en memoria y la estructura de carpetas para que **6 agentes de IA trabajen en paralelo** (módulos M1 a M7) sin conflictos.

---

## 2. Stack y versiones fijadas
- **Next.js**: `16.4.6` (App Router, `src/`, alias `@/*`)
- **React**: `19.3.0`
- **TypeScript**: `5.9.3` (`strict: true`, sin `any`)
- **Tailwind CSS**: `4.3.3` + `shadcn/ui` (tema azul lago Titicaca `#0E7490` + acento ámbar)
- **Estado y formularios**: `zustand` `5.1.0`, `zod` `4.6.7`, `react-hook-form` `7.92.0`, `@hookform/resolvers` `7.0.9`
- **Mapas 2D**: `maplibre-gl` `6.19.0`, `react-map-gl` `8.1.3` (importar desde `react-map-gl/maplibre`), `@turf/turf` `7.4.0`
- **Datos y visualización**: `@supabase/supabase-js` `2.119.2`, `@supabase/ssr` `0.12.7`, `recharts` `3.11.1`, `@tanstack/react-table` `9.3.1`
- **UI y animaciones**: `lucide-react` `1.81.0`, `motion` `14.14.0`, `sonner` `2.0.8`
- **IA (solo servidor)**: `ai` `7.0.183`

Todas las dependencias en `package.json` están fijadas con versiones exactas (sin `^` ni `latest`).

---

## 3. Mapa de carpetas

```text
punomovil/
├─ src/
│  ├─ app/
│  │  ├─ (public)/                         # Páginas indexables (SEO)
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx                       # Landing + accesos por rol + ciudades
│  │  │  ├─ rutas/[ciudad]/page.tsx        # Placeholder M3
│  │  │  ├─ rutas/[ciudad]/[linea]/page.tsx# Placeholder M3
│  │  │  ├─ empresas/[slug]/page.tsx       # Placeholder M3
│  │  │  └─ alertas/page.tsx               # Placeholder M3
│  │  ├─ (app)/                            # App operativa (robots: noindex)
│  │  │  ├─ layout.tsx                     # AppHeader + RoleSwitcher
│  │  │  ├─ pasajero/page.tsx              # Placeholder M2
│  │  │  ├─ conductor/page.tsx             # Placeholder M4
│  │  │  └─ admin/page.tsx                 # Placeholder M5
│  │  ├─ api/ai/clasificar/route.ts        # Placeholder M6 (HTTP 501)
│  │  ├─ sitemap.ts                        # Ciudades, rutas y empresas desde lib/data
│  │  ├─ robots.ts                         # Bloquea /pasajero, /conductor, /admin, /api
│  │  ├─ layout.tsx                        # Metadata base en español, Geist, Toaster
│  │  └─ globals.css                       # Tokens Tailwind v4 (Titicaca + Ámbar)
│  ├─ features/                            # Zona aislada por módulo
│  │  ├─ map/                              # M1: MapLibre 2D + Turf
│  │  ├─ passenger/                        # M2: Pasajero
│  │  ├─ seo/                              # M3: Páginas públicas SEO
│  │  ├─ driver/                           # M4: Conductor
│  │  ├─ admin/                            # M5: Panel administrativo
│  │  ├─ ai/                               # M6: Clasificación IA y voz
│  │  └─ realtime/                         # M7: Suscripción Supabase Realtime
│  ├─ components/
│  │  ├─ ui/                               # Componentes shadcn/ui
│  │  └─ shared/                           # RoleSwitcher, AppHeader, EmptyState, StatusBadge, SeverityBadge
│  ├─ lib/
│  │  ├─ types.ts                          # CONTRATO COMPARTIDO + esquemas Zod
│  │  ├─ constants.ts                      # Etiquetas en español y paleta de estados/gravedad
│  │  ├─ store.ts                          # Zustand (rol, ciudad, ruta seleccionada)
│  │  ├─ utils.ts                          # Helper cn()
│  │  ├─ supabase/{client.ts,server.ts}    # Clientes Supabase (uso exclusivo de lib/data y realtime)
│  │  └─ data/                             # Capa de acceso a datos (Supabase o seed en memoria)
│  └─ data/seed.ts                         # Datos semilla referenciales de demostración
├─ supabase/
│  ├─ schema.sql                           # Tablas snake_case, índices, RLS demo y Realtime
│  └─ seed.sql                             # Equivalente SQL de src/data/seed.ts
├─ .env.example
└─ ARCHITECTURE.md
```

---

## 4. Contrato compartido (`src/lib/types.ts`)
- **Tipos de dominio**: `TransportType`, `Role`, `LngLat`, `City`, `Company`, `Stop`, `Route`, `Driver`, `Vehicle`, `StarRating`, `Rating`, `ReportCategory`, `Severity`, `ReportStatus`, `AIClassification`, `PassengerReport`, `LostItemStatus`, `LostItem`, `IncidentType`, `IncidentStatus`, `IncidentSource`, `Incident`, `RoadStatus`.
- **Tipos auxiliares**: `IncidentFilters`, `ReportFilters`, `LostItemFilters`, `DriverStats`, `CompanyStats`.
- **Esquemas Zod**: `ratingSchema`, `passengerReportSchema`, `lostItemSchema`, `incidentSchema` (y sus tipos inferidos `*Input`).

> **Convención de coordenadas**: `Route.path` usa tuplas `LngLat` (`[lng, lat]`) compatibles con GeoJSON, MapLibre y Turf. `City`, `Stop` e `Incident` usan `{ lat, lng }`.

---

## 5. Capa de datos (`src/lib/data/index.ts`)
Si `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` están definidas, consulta y escribe en Supabase. Si no, opera sobre el almacén en memoria inicializado con `src/data/seed.ts` (persistido en `globalThis` para sobrevivir recargas HMR en desarrollo).

| Función | Parámetros | Retorno |
| :--- | :--- | :--- |
| `isUsingSupabase` | `()` | `boolean` |
| `getCities` | `()` | `Promise<City[]>` |
| `getCityBySlug` | `(slug: string)` | `Promise<City \| null>` |
| `getCompanies` | `(citySlug?: string)` | `Promise<Company[]>` |
| `getCompanyBySlug` | `(slug: string)` | `Promise<Company \| null>` |
| `getCompanyStats` | `()` | `Promise<CompanyStats[]>` |
| `getRoutes` | `(citySlug?: string)` | `Promise<Route[]>` |
| `getRouteBySlug` | `(citySlug: string, routeSlug: string)` | `Promise<Route \| null>` |
| `getRouteById` | `(id: string)` | `Promise<Route \| null>` |
| `getDrivers` | `(companyId?: string)` | `Promise<Driver[]>` |
| `getDriverById` | `(id: string)` | `Promise<Driver \| null>` |
| `getDriverStats` | `()` | `Promise<DriverStats[]>` |
| `getVehicles` | `(routeId?: string)` | `Promise<Vehicle[]>` |
| `getVehicleByCode` | `(code: string)` | `Promise<Vehicle \| null>` |
| `getVehicleById` | `(id: string)` | `Promise<Vehicle \| null>` |
| `getRatings` | `(vehicleId?: string)` | `Promise<Rating[]>` |
| `createRating` | `(input: RatingInput)` | `Promise<Rating>` |
| `getReports` | `(filters?: ReportFilters)` | `Promise<PassengerReport[]>` |
| `createPassengerReport` | `(input: PassengerReportInput, ai?: AIClassification)` | `Promise<PassengerReport>` |
| `updateReportStatus` | `(id: string, status: ReportStatus)` | `Promise<PassengerReport \| null>` |
| `updateReportAI` | `(id: string, ai: AIClassification)` | `Promise<PassengerReport \| null>` |
| `getLostItems` | `(filters?: LostItemFilters)` | `Promise<LostItem[]>` |
| `createLostItem` | `(input: LostItemInput)` | `Promise<LostItem>` |
| `updateLostItemStatus` | `(id: string, status: LostItemStatus)` | `Promise<LostItem \| null>` |
| `getIncidents` | `(filters?: IncidentFilters)` | `Promise<Incident[]>` |
| `createIncident` | `(input: IncidentInput)` | `Promise<Incident>` |
| `updateIncidentStatus` | `(id: string, status: IncidentStatus)` | `Promise<Incident \| null>` |

---

## 6. Reglas para los agentes paralelos (M1–M7)
1. **Propiedad por carpeta**: Cada agente trabaja exclusivamente dentro de `src/features/<su-modulo>/` y la página/ruta asignada en `src/app/`. No modificar `src/lib/types.ts` ni `src/lib/data/*` sin coordinación.
2. **Sin Supabase directo en UI**: Ningún componente puede importar `@/lib/supabase/*` ni `@supabase/supabase-js`; siempre usar `@/lib/data`.
3. **Mapa 2D estricto**: Sin 3D, `deck.gl` ni `Three.js`. Todo componente de mapa debe ser `"use client"` y cargarse con `dynamic(..., { ssr: false })`.
4. **Secretos solo en servidor**: `AI_API_KEY` jamás lleva prefijo `NEXT_PUBLIC_`.
5. **Idioma y calidad**: Toda la interfaz en español, TypeScript estricto sin `any`.

---

## 7. Cómo correr el proyecto

```bash
cd punomovil
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. No requiere Supabase configurado para funcionar en modo demo.

Para conectar Supabase (opcional):
1. Copia `.env.example` a `.env.local` y completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Ejecuta `supabase/schema.sql` y luego `supabase/seed.sql` en el SQL Editor de Supabase.

Validación de producción:
```bash
pnpm lint
pnpm build
```

---

## 8. Decisiones tomadas
- **8 rutas en `seed.ts` y `seed.sql`**: El listado de requisitos detallaba 3 urbanas en Puno + 2 urbanas en Juliaca + 1 interurbana Puno–Juliaca + 1 interprovincial Puno–Desaguadero + 1 lacustre Muelle–Uros (8 en total). Se incluyeron todas para cubrir cada modalidad regional.
- **Columna `stop_order` en SQL**: En PostgreSQL `order` es palabra reservada; se usó `stop_order` en `public.stops` y se mapea a `Stop.order` en `src/lib/data/routes.ts`.
- **Almacén en memoria sobre `globalThis`**: En modo demo sin Supabase, `src/lib/data/runtime.ts` persiste las mutaciones en `globalThis.__punomovilMemoryStore` para evitar pérdidas durante HMR en desarrollo.
- **Next.js 16 `cacheComponents: true`**: Las rutas dinámicas que leen `await params` envuelven su lectura en `<Suspense>` (o usan `generateStaticParams` / `"use cache"`) para cumplir con el prerenderizado estricto de Next.js 16.4.6.
- **Funciones adicionales en `lib/data`**: Se añadieron `updateReportStatus`, `updateReportAI`, `getCities`, `getCompanies`, `getDrivers`, `getVehicles`, `getLostItems` y `getRatings` para que los módulos M2–M6 no necesiten editar el núcleo.
- **Workspace limpio**: El directorio `d:\vide-coding\proyect` estaba vacío (no existía `buses-main`), por lo que el proyecto se inicializó en `d:\vide-coding\proyect\punomovil`.
