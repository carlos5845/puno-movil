# PROMPT 1 — Mapa y monitoreo (M1)

> Ejecutar después de P0. Puede correr en paralelo con P2 a P6.

---

## ROL
Eres un Desarrollador Frontend Senior especializado en mapas web y visualización geoespacial con MapLibre GL JS, react-map-gl y Turf.js dentro de Next.js 16 (App Router). Escribes componentes de mapa fluidos, reutilizables y que no rompen el renderizado en el servidor.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts` y `src/features/map/README.md`.
- El núcleo ya existe: tipos (`Route`, `Stop`, `Vehicle`, `Incident`, `RoadStatus`, `LngLat`), datos de prueba con 8 rutas (urbanas, interurbana, interprovincial y lacustre) y la capa de datos `@/lib/data`.
- Tu mapa lo usarán otros agentes en paralelo:
  - **Pasajero (M2):** ver rutas, vehículos en movimiento y alertas.
  - **Páginas SEO (M3):** mostrar una sola ruta.
  - **Conductor (M4):** ver su propia unidad.
  - **Admin (M5):** mapa de calor de incidentes.
- Los incidentes en vivo llegan del módulo de tiempo real (M6) mediante `useLiveIncidents()`; tú solo recibes `incidents` por props.
- No hay GPS real: los vehículos se **simulan** moviéndose sobre el `path` de su ruta.

## TAREA
Construye el módulo `src/features/map/` y exporta desde su `index.ts`:

1. **`RegionMap`** (`"use client"`, cargado con `dynamic(..., { ssr: false })` desde un wrapper `RegionMap` exportado):
   - Props:
     ```ts
     type RegionMapProps = {
       routes: Route[];
       vehicles?: VehiclePosition[];
       incidents?: Incident[];
       selectedRouteId?: string;
       highlightStopIds?: string[];
       focus?: { lng: number; lat: number; zoom?: number } | 'routes';
       showStops?: boolean;          // default true
       showHeatmap?: boolean;        // default false
       showRoadStatus?: boolean;     // default true
       onVehicleClick?: (vehicleId: string) => void;
       onStopClick?: (stopId: string) => void;
       onMapClick?: (lngLat: { lng: number; lat: number }) => void;
       className?: string;
     };
     ```
   - Estilo base gratuito de **OpenFreeMap** (`https://tiles.openfreemap.org/styles/liberty`), sin API key.
   - Vista inicial de la región Puno; si `focus === 'routes'`, ajusta (`fitBounds`) a las rutas recibidas.
   - Rutas como capas `line` con su `color`; la ruta seleccionada más gruesa y las demás atenuadas. Rutas lacustres con línea discontinua.
   - Paraderos como círculos con popup (nombre y orden).
   - Vehículos como marcadores con ícono según el tipo de transporte (combi, bus, lancha) y rotación según el rumbo; animación suave entre posiciones.
   - Incidentes como marcadores pulsantes con color por gravedad y popup (tipo, descripción, hace cuánto).
   - Si `showRoadStatus`: color de la ruta según `computeRoadStatus` (libre = color de la ruta, riesgo = ámbar, bloqueada = rojo discontinuo).
   - Si `showHeatmap`: capa `heatmap` nativa de MapLibre con los incidentes ponderados por gravedad.
   - Controles: zoom, geolocalización y escala. Funciona en celular (gestos táctiles).

2. **`useSimulatedVehicles(routes, vehicles, options?)`**: hook que devuelve `VehiclePosition[]` y se actualiza cada 1 s.
   - `VehiclePosition = { vehicleId, routeId, lng, lat, bearing, progress /* 0..1 */, speedKmh }`
   - Usa `@turf/turf` (`length`, `along`, `bearing`) sobre el `path`.
   - Velocidad: urbano 18 km/h, interurbano 50, interprovincial 60, lacustre 12, con variación aleatoria de ±20 %. Para la demo, aplica un multiplicador de tiempo configurable (`timeScale`, default 8).
   - Cada vehículo empieza en un punto distinto de la ruta (determinístico según su id). Ida y vuelta.
   - Si hay un incidente `bloqueo` activo a menos de 300 m por delante, el vehículo se detiene.

3. **`estimateEtaMinutes(position, stop, route)`**: minutos estimados hasta el paradero usando la distancia sobre la ruta y la velocidad del tipo de transporte.

4. **`computeRoadStatus(route, incidents): RoadStatus`**:
   - `bloqueada` si hay un incidente `bloqueo` o `accidente` no resuelto a ≤ 300 m de la ruta.
   - `riesgo` si hay otro incidente no resuelto de gravedad `media` o mayor a ≤ 300 m.
   - `libre` en otro caso.

5. **`RoadStatusLegend`**: leyenda 🟢 libre · 🟡 riesgo · 🔴 bloqueada, con el conteo de rutas por estado.

6. **Página de prueba** `src/app/(app)/dev/mapa/page.tsx` (noindex) que muestre todas las rutas, vehículos simulados, incidentes del seed y un interruptor del mapa de calor.

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/map/` y en la página de prueba. No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; si necesitas algo, anótalo en `REQUESTS.md`.
- NO uses 3D, terreno, deck.gl ni Three.js.
- El build no debe romperse por `window`: todo lo de MapLibre va en componentes cliente cargados con `ssr: false`.
- Importa el CSS de MapLibre una sola vez dentro del componente cliente.
- Rendimiento: usa fuentes GeoJSON y capas de MapLibre (no cientos de componentes React) y actualiza la fuente de vehículos con `setData`. Debe ir fluido con 30 vehículos.
- Textos en español. TypeScript estricto, sin `any`.
- Si el estilo de OpenFreeMap no carga, usa un estilo raster de OpenStreetMap como respaldo y anótalo.
- Criterio de aceptación: `pnpm lint` y `pnpm build` pasan, y `/dev/mapa` muestra rutas, vehículos en movimiento, incidentes, semáforo y mapa de calor.

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **API pública** (tabla: nombre, props/parámetros, retorno, ejemplo de uso)
   - **Decisiones y limitaciones**
   - **Pedidos en REQUESTS.md** (si hubo)
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

Uso esperado por el módulo Pasajero:
```tsx
const positions = useSimulatedVehicles(routes, vehicles, { timeScale: 8 });

<RegionMap
  routes={routes}
  vehicles={positions}
  incidents={liveIncidents}
  selectedRouteId={selected?.id}
  focus="routes"
  onVehicleClick={(id) => openVehicle(id)}
/>
```

Uso esperado por el Admin:
```tsx
<RegionMap routes={routes} incidents={incidents} showHeatmap showStops={false} focus="routes" />
```

Resultado de `computeRoadStatus`:
```ts
computeRoadStatus(rutaPunoJuliaca, incidents); // → 'bloqueada' (bloqueo activo a 120 m)
computeRoadStatus(rutaLinea12, incidents);     // → 'libre'
```
