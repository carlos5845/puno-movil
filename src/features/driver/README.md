# Feature: `driver` (Módulo M4 — Conductor)

## Responsabilidad
- Flujo rápido y accesible para que el conductor seleccione su unidad/ruta y reporte incidentes (`createIncident` con `incidentSchema`): bloqueos, paros, accidentes, fallas mecánicas, congestión o clima adverso.
- Historial reciente de incidentes reportados (`getIncidents`).

## Reglas obligatorias
- Solo importar datos desde `@/lib/data` y tipos desde `@/lib/types`.
- Integrarse dentro de `src/app/(app)/conductor/page.tsx`.
- Optimizado para uso móvil con botones claros y feedback mediante `sonner`.
