# PROMPT 4 — Conductor (M4)

> Ejecutar después de P0. Puede correr en paralelo con P1 a P3, P5 y P6.

---

## ROL
Eres un Desarrollador Frontend Senior especializado en interfaces para usuarios en movimiento (conductores, repartidores), con Next.js 16, React 19, shadcn/ui, react-hook-form y zod. Diseñas pantallas que se usan en segundos, con botones grandes, poco texto y la voz como entrada principal.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts`, `src/lib/schemas.ts` y `src/features/driver/README.md`.
- El conductor reporta incidentes (accidente, falla mecánica, congestión, bloqueo, seguridad, clima, otro) y esos incidentes deben aparecer **al instante** en el mapa de los pasajeros: es el gancho principal del proyecto.
- Ya existen: la capa de datos `@/lib/data` y las Server Actions `createIncident`, `updateLostItemStatus` en `@/lib/data/actions`.
- Componentes de otros agentes (importa por nombre aunque sean placeholders):
  - `@/features/map`: `RegionMap`, `useSimulatedVehicles`
  - `@/features/ai`: `VoiceInputButton`, `useSpeechToText`, `classifyText(text, 'incidente')`
  - `@/features/realtime`: `publishIncidentEvent(incident)` (avisa a todos los clientes)
- No hay login: el conductor elige su unidad de una lista.

## TAREA
Construye `src/features/driver/` y la página `src/app/(app)/conductor/page.tsx`. Exporta desde `index.ts`: `DriverView`, `IncidentReportForm`.

1. **Selección de unidad**: lista con buscador de vehículos (código, placa, ruta). La unidad elegida se guarda en el store de Zustand (`persist`) y se puede cambiar.

2. **`DriverView`** (pantalla principal):
   - Encabezado con la unidad, la ruta, el conductor y su calificación promedio.
   - Mapa compacto con su ruta y la posición simulada de su unidad.
   - **Botón principal enorme** "🚨 Reportar incidente" (ocupa todo el ancho, al menos 72 px de alto).
   - **Botones rápidos de un toque** (crean el incidente en un paso, con la ubicación actual): 🚧 Bloqueo · 🚗 Accidente · 🔧 Falla mecánica · 🐌 Congestión.
   - Lista "Mis reportes de hoy" con su estado (reportado, en atención, resuelto).
   - Pestaña "Objetos olvidados en mi unidad" con los reportes de pasajeros y botones para cambiar el estado: Encontrado → En coordinación → Devuelto. Si se marca "Encontrado", se muestra el contacto del pasajero.

3. **`IncidentReportForm`** (dentro de un `Sheet` o `Dialog`):
   - Tipo de incidente con tarjetas grandes con ícono.
   - Descripción con **`VoiceInputButton`** como opción principal ("Mantén presionado para hablar"), con texto como alternativa.
   - Al terminar de dictar o escribir, llama a `classifyText(texto, 'incidente')` y precompleta tipo y gravedad (editables); muestra `AIClassificationBadge`.
   - Ubicación automática: la posición simulada de su unidad; si el navegador da GPS real, ofrécelo como opción. Muestra un mini mapa con el punto.
   - Gravedad (baja, media, alta, crítica) y foto opcional.
   - Al enviar: `createIncident` → `publishIncidentEvent` → toast "Alerta enviada a los pasajeros de la ruta" → vibración (`navigator.vibrate`) si está disponible.

4. **Modo conducción**: interruptor que agranda los botones, oculta el texto secundario y pone fondo oscuro de alto contraste.

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/driver/` y `src/app/(app)/conductor/`. No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; usa `REQUESTS.md` si necesitas algo.
- Mutaciones solo con las Server Actions; validación con `incidentSchema` de `@/lib/schemas`.
- Un reporte rápido debe enviarse en **máximo 2 toques**; el completo, en menos de 20 segundos.
- Muestra en la interfaz un aviso: "Reporta solo cuando el vehículo esté detenido".
- Si `classifyText` o la voz fallan, el formulario sigue funcionando de forma manual.
- Si algún módulo de otro agente aún es placeholder, la pantalla igual renderiza.
- Accesibilidad: alto contraste, botones de al menos 56 px y `aria-label` en todos los íconos.
- Textos en español. TypeScript estricto.
- Criterio de aceptación: `pnpm lint` y `pnpm build` pasan; se elige una unidad, se envía un incidente rápido y uno completo, y aparecen en "Mis reportes de hoy" y en `getIncidents()`; se cambia el estado de un objeto olvidado; todo sin Supabase.

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **Flujos implementados** (tabla: flujo, número de toques, componente)
   - **Integración con IA y tiempo real** (qué funciones llama y qué pasa si fallan)
   - **Pedidos en REQUESTS.md**
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

Reporte por voz:
```
🎙️ "Hay un bloqueo con piedras en la salida a Juliaca, pasando el óvalo"
→ Tipo: Bloqueo · Gravedad: Alta (IA, 92 %)
→ Ubicación: -15.8121, -70.0298 (posición de la unidad PUN-PJ-002)
→ [Enviar alerta]
✅ "Alerta enviada a los pasajeros de la ruta Puno–Juliaca"
```

Incidente que debe crearse:
```ts
{
  vehicleId: 'veh-pun-pj-002',
  driverId: 'drv-03',
  routeId: 'route-puno-juliaca',
  type: 'bloqueo',
  description: 'Hay un bloqueo con piedras en la salida a Juliaca, pasando el óvalo',
  lat: -15.8121,
  lng: -70.0298,
  severity: 'alta',
  source: 'conductor',
}
```
