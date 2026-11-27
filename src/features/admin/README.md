# Feature: `admin` (Módulo M5 — Panel Administrativo)

## Responsabilidad
- Dashboard para empresas de transporte y municipalidades con KPIs, gráficos (`recharts`) y tablas (`@tanstack/react-table`).
- Gestión de reportes de pasajeros (`getReports`, `updateReportStatus`), incidentes viales (`getIncidents`, `updateIncidentStatus`) y objetos olvidados (`getLostItems`, `updateLostItemStatus`).
- Ranking de conductores (`getDriverStats`) y empresas (`getCompanyStats`).

## Reglas obligatorias
- Solo importar datos desde `@/lib/data` y tipos desde `@/lib/types`.
- Integrarse dentro de `src/app/(app)/admin/page.tsx`.
- Reutilizar `StatusBadge` y `SeverityBadge` de `@/components/shared`.
