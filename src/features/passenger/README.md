# Feature: `passenger` (Módulo M2 — Pasajero)

## Responsabilidad
- Buscador de rutas por ciudad, tipo de transporte y paraderos.
- Identificación de unidad por código/QR (`getVehicleByCode`).
- Formularios validados con `react-hook-form` + `zod` (`ratingSchema`, `passengerReportSchema`, `lostItemSchema`):
  - Calificar conductor/unidad (`createRating`)
  - Reportar maltrato, cobro indebido, acoso, etc. (`createPassengerReport`)
  - Registrar y consultar objetos olvidados (`createLostItem`, `getLostItems`)

## Reglas obligatorias
- Solo importar datos desde `@/lib/data` y tipos desde `@/lib/types`.
- Integrarse dentro de `src/app/(app)/pasajero/page.tsx`.
- Toda la interfaz en español y mobile-first.
