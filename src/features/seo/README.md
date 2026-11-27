# Feature: `seo` (Módulo M3 — Páginas Públicas SEO)

## Responsabilidad
- Implementar vistas públicas indexables:
  - `/rutas/[ciudad]`
  - `/rutas/[ciudad]/[linea]`
  - `/empresas/[slug]`
  - `/alertas`
- Generar `generateMetadata`, `generateStaticParams` y datos estructurados JSON-LD (`BusTrip` / `Place` / `Organization`).

## Reglas obligatorias
- Consumir datos exclusivamente desde `@/lib/data` en Server Components.
- Mantener URLs y slugs sincronizados con `src/app/sitemap.ts`.
