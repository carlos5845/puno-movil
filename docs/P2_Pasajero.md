# PROMPT 2 — Pasajero (M2)

> Ejecutar después de P0. Puede correr en paralelo con P1 y P3 a P6.

---

## ROL
Eres un Desarrollador Full Stack Senior con mucha experiencia en UX móvil, especializado en Next.js 16 (App Router), React 19, shadcn/ui, react-hook-form y zod. Diseñas flujos cortos, claros y accesibles para usuarios que están de pie dentro de una combi, con una sola mano y poca señal.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts`, `src/lib/schemas.ts` y `src/features/passenger/README.md`.
- Ya existen: la capa de datos `@/lib/data` (lecturas) y las Server Actions en `@/lib/data/actions` (`createRating`, `createPassengerReport`, `createLostItem`).
- Otros agentes construyen en paralelo (importa por estos nombres aunque todavía sean placeholders):
  - `@/features/map`: `RegionMap`, `useSimulatedVehicles`, `estimateEtaMinutes`, `computeRoadStatus`, `RoadStatusLegend`
  - `@/features/realtime`: `useLiveIncidents(initial)` → `Incident[]` en vivo
  - `@/features/ai`: `VoiceInputButton`, `classifyText(text, 'reporte')` → `AIClassification`
- Cada vehículo tiene un código único (ej. `PUN-L12-034`) y un QR que contiene la URL `/pasajero?unidad=PUN-L12-034`.

## TAREA
Construye `src/features/passenger/` y la página `src/app/(app)/pasajero/page.tsx`. Exporta desde `index.ts`: `PassengerView`, `ScanUnitDialog`, `RouteSearch`.

1. **`PassengerView`** (pantalla principal del pasajero):
   - Mapa a pantalla completa (`RegionMap`) con rutas, vehículos simulados e incidentes en vivo.
   - Panel inferior tipo *bottom sheet* (shadcn `Sheet` o `Drawer`) con: selector de ciudad, `RouteSearch`, la leyenda del semáforo y la lista de alertas activas.
   - Banner animado (Motion) cuando llega un incidente nuevo de gravedad alta o crítica, más un toast con `sonner`.
   - Botón flotante grande **"Escanear unidad"**.
   - Si la URL trae `?unidad=CODIGO`, abre directamente `ScanUnitDialog` con esa unidad.

2. **`RouteSearch`**:
   - Dos selectores con búsqueda (origen y destino) con los paraderos de la ciudad elegida, más un botón "Usar mi ubicación" que elige el paradero más cercano.
   - Lógica `findRoutesBetween(originStopId, destinationStopId, routes)` en `features/passenger/lib/search.ts`:
     - Directas: rutas que contienen ambos paraderos en orden (o paraderos a ≤ 400 m de los elegidos).
     - Si no hay directas, propone **1 transbordo** en un paradero compartido o a ≤ 300 m.
   - Resultado en tarjetas: línea y color, tipo, tarifa, paradero donde subir y donde bajar, número de paraderos, tiempo estimado de llegada del vehículo más cercano (`estimateEtaMinutes`) y estado de la vía (`computeRoadStatus`).
   - Al tocar una tarjeta se resalta la ruta en el mapa.

3. **`ScanUnitDialog`**:
   - Pestaña "Escanear QR" con `@yudiel/react-qr-scanner` (cámara trasera) y pestaña "Ingresar código" manual.
   - Busca la unidad con `getVehicleByCode` y muestra la **ficha**: placa, conductor (foto o avatar con iniciales), empresa, ruta, calificación promedio con estrellas y número de calificaciones.
   - 4 acciones grandes:
     - ⭐ **Calificar:** 1 a 5 estrellas (`StarRating`), comentario opcional y chips rápidos ("Amable", "Puntual", "Conduce bien", "Música alta", "No respetó paradero").
     - 🚨 **Reportar conductor:** categoría, descripción (con `VoiceInputButton`), foto opcional (cámara o archivo; en modo seed guárdala como data URL de hasta 1 MB) y gravedad. Al escribir la descripción, botón "Clasificar con IA" que llama a `classifyText` y precompleta categoría y gravedad (el usuario puede cambiarlas). Muestra `AIClassificationBadge`.
     - 🎒 **Objeto olvidado:** descripción, foto opcional y contacto (teléfono o correo). Después muestra el número de seguimiento y el estado.
     - 🛡️ **Viaje seguro:** genera un enlace `/viaje/[token]`, con el token codificando `vehicleCode` y la hora de inicio en base64url. Botones "Copiar enlace" y "Compartir por WhatsApp" (`https://wa.me/?text=...`).
   - Confirmación con toast y una animación breve de éxito en cada envío.

4. **Página `/viaje/[token]`** (`src/app/viaje/[token]/page.tsx`, noindex): decodifica el token y muestra un encabezado genérico ("Un familiar comparte su viaje contigo", sin nombres), con la ficha de la unidad, la ruta y la posición simulada en el mapa, más el botón "Llamar al 105 (PNP)".

5. **Página `/pasajero`**: renderiza `PassengerView` con datos cargados en el servidor (rutas, vehículos e incidentes iniciales) y los pasa como props.

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/passenger/`, `src/app/(app)/pasajero/` y `src/app/viaje/`. No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; usa `REQUESTS.md` si necesitas algo.
- Mutaciones solo por las Server Actions de `@/lib/data/actions`. Validación con los esquemas zod de `@/lib/schemas`.
- Si un módulo de otro agente aún es placeholder, la pantalla igual debe renderizar (usa estados vacíos).
- Mobile-first: botones de al menos 44 px, textos legibles al sol, máximo 3 toques para enviar un reporte.
- Accesibilidad: etiquetas en todos los campos, foco visible y `aria-label` en los botones de íconos.
- Si no hay permiso de cámara, cambia automáticamente a "Ingresar código".
- No pidas datos personales innecesarios: el reporte es anónimo; el contacto solo se pide en objetos olvidados.
- Textos en español. TypeScript estricto.
- Criterio de aceptación: `pnpm lint` y `pnpm build` pasan; se puede buscar una ruta, abrir una unidad por código, calificar, reportar, registrar un objeto olvidado y abrir el enlace de viaje seguro, todo sin Supabase.

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **Flujos implementados** (tabla: flujo, pasos, componente)
   - **Dependencias de otros módulos** y cómo se comporta si aún no existen
   - **Pedidos en REQUESTS.md**
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

Resultado de búsqueda esperado:
```
┌──────────────────────────────────────────────┐
│ ● Línea 12 · Urbano · S/ 1.00                │
│ Sube en: Terminal Terrestre                   │
│ Baja en: Ciudad Universitaria UNA (6 paraderos)│
│ Próxima combi: 4 min · Vía 🟢 libre            │
└──────────────────────────────────────────────┘
```

Clasificación con IA precompletando el formulario:
```
Descripción: "el chofer iba hablando por celular y casi choca en la curva"
→ Categoría: Conducción peligrosa · Gravedad: Alta
→ Acción sugerida: "Notificar a la empresa y revisar el historial del conductor"
```

Mensaje de WhatsApp del viaje seguro:
```
Estoy viajando en PunoMóvil 🚌 Unidad PUN-L12-034 (placa Z1A-934), Línea 12.
Sigue mi viaje aquí: https://punomovil.vercel.app/viaje/eyJ2IjoiUFVOLUwxMi0wMzQi...
```
