# Pedidos entre agentes (`REQUESTS.md`)

Registro de dependencias e integraciones resueltas entre los módulos M0–M7.

## Estado final (P7 · Integración completada)
- ✅ `src/lib/schemas.ts`: creado re-exportando los esquemas Zod desde `src/lib/types.ts`.
- ✅ `src/lib/data/actions.ts`: creadas las Server Actions (`"use server"`) para todas las mutaciones + `resetDemoData()` para modo local.
- ✅ `src/lib/store.ts`: agregado `driverVehicleId` persistido en Zustand para M4.
- ✅ `src/components/shared/StarRating.tsx`: componente compartido 1–5 estrellas usado por M2, M3, M4 y M5.
- ✅ `src/features/ai/*` y `src/app/api/ai/clasificar/route.ts`: implementación completa de M6 (LLM + reglas + Web Speech API) reemplazando todos los placeholders.
- ✅ `src/features/realtime/*`: implementación completa de M6 (Supabase Realtime `postgres_changes` + `broadcast` + `BroadcastChannel` + `LiveIndicator`) integrada en M2, M4 y M5.
- ✅ `src/app/robots.ts`: bloquea `/pasajero`, `/conductor`, `/admin`, `/api` y `/viaje`.
- ✅ Paquetes QR fijados con versión exacta: `@yudiel/react-qr-scanner@2.6.0` y `qrcode.react@4.2.0`.
- ✅ Páginas de despliegue y demo listas: `not-found.tsx`, `error.tsx`, `/dev/mapa`, `/dev/tiempo-real`, `/dev/qr`, `DEMO.md` y `README.md`.
