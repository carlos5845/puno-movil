# Pedidos entre agentes (`REQUESTS.md`)

Registro de dependencias o mejoras solicitadas al núcleo (M0) o a otros módulos.

## Resueltos al preparar M2 (Pasajero)
- `src/lib/schemas.ts`: creado re-exportando los esquemas Zod desde `src/lib/types.ts` (sin modificar `types.ts`).
- `src/lib/data/actions.ts`: creadas las Server Actions (`"use server"`) para `createRating`, `createPassengerReport`, `createLostItem`, `updateLostItemStatus`, `createIncident`, `updateIncidentStatus` y `updateReportStatus`.
- `src/components/shared/StarRating.tsx`: componente compartido de estrellas 1–5 (interactivo y solo lectura).
- `src/app/robots.ts`: agregado `/viaje` a `disallow`.
- `src/features/realtime/index.ts` y `src/features/ai/index.ts`: agregados placeholders tipados mínimos (`useLiveIncidents`, `classifyText`, `VoiceInputButton`, `AIClassificationBadge`) para permitir compilación limpia de M2 hasta que M6 los reemplace con su implementación completa.
- `@yudiel/react-qr-scanner@2.6.0`: instalado con versión exacta en `package.json`.

## Pendientes para M6 (IA y Tiempo Real)
- Reemplazar los placeholders en `src/features/ai/index.ts` (`classifyText`, `useSpeechToText`, `VoiceInputButton`, `AIClassificationBadge`) y `src/features/realtime/index.ts` (`useLiveIncidents`, `publishIncidentEvent`) respetando las firmas ya consumidas por M2 y M4.

## Resueltos al preparar M4 (Conductor)
- `src/lib/store.ts`: agregado `driverVehicleId` y `setDriverVehicleId` (persistido en Zustand) para recordar la unidad seleccionada por el conductor.
- `src/features/realtime/index.ts`: agregado `publishIncidentEvent` con `BroadcastChannel` local para difusión entre pestañas mientras M6 integra Supabase Realtime.
- `src/features/ai/index.ts`: agregado placeholder `useSpeechToText`.
