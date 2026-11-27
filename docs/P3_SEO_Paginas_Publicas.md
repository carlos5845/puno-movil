# PROMPT 3 — SEO y páginas públicas (M3)

> Ejecutar después de P0. Puede correr en paralelo con P1, P2 y P4 a P6.

---

## ROL
Eres un Desarrollador Next.js Senior y especialista en SEO técnico. Dominas `generateMetadata`, `generateStaticParams`, Server Components, datos estructurados (JSON-LD / schema.org), imágenes Open Graph dinámicas y Core Web Vitals. Escribes páginas rápidas, semánticas y pensadas para lo que la gente realmente busca en Google.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts` y `src/features/seo/README.md`.
- Gancho del proyecto: **hoy nadie encuentra en Google qué combi tomar en Puno**. Cada ciudad, ruta y empresa debe tener su propia página indexable que responda búsquedas como:
  - "qué combi me lleva a la UNA Puno"
  - "transporte Puno Juliaca horario"
  - "lancha a los Uros precio"
  - "línea 12 Puno paraderos"
- Ya existen: la capa de datos `@/lib/data`, `sitemap.ts` y `robots.ts` base, y placeholders en `src/app/(public)/rutas/...`, `empresas/[slug]` y `alertas`.
- Componentes de otros agentes (importa por nombre aunque sean placeholders): `RegionMap` y `computeRoadStatus` de `@/features/map`.

## TAREA
Construye `src/features/seo/` (exporta `buildRouteMetadata`, `RouteJsonLd`, `CompanyJsonLd`) y completa las páginas públicas:

1. **`/rutas/[ciudad]`** — "Transporte público en {Ciudad}"
   - `generateStaticParams` con todas las ciudades.
   - H1, introducción de 2 o 3 frases, lista de rutas agrupadas por tipo (urbano, interurbano, interprovincial, lacustre) con color, código, tarifa, frecuencia y enlace.
   - Mapa con todas las rutas de la ciudad (componente cliente, cargado después del contenido).
   - Enlaces a las otras ciudades.

2. **`/rutas/[ciudad]/[linea]`** — "{Ruta}: paraderos, horario y tarifa"
   - `generateStaticParams` con todas las rutas.
   - Contenido en HTML del servidor (indexable sin JavaScript):
     - Lista ordenada de paraderos.
     - Tarifa, frecuencia, horario y empresa (con enlace a su página).
     - Estado actual de la vía (🟢🟡🔴) e incidentes activos.
     - Sección de preguntas frecuentes generada desde los datos (¿Cuánto cuesta? ¿Cada cuánto pasa? ¿Dónde tomarla? ¿A qué hora empieza?).
   - Mapa de la ruta debajo del contenido.
   - Llamado a la acción: "Ver combis en vivo" → `/pasajero`.
   - Breadcrumbs: Inicio › Rutas › {Ciudad} › {Ruta}.
   - `revalidate = 60`, para que el estado de la vía se actualice.

3. **`/empresas/[slug]`** — "{Empresa}: rutas y calificación"
   - Rutas que opera, calificación promedio, número de reportes, posición en el ranking (`getCompanyStats`) y una barra de puntaje de 0 a 100.
   - Nota de transparencia: "Calificaciones hechas por pasajeros en PunoMóvil".

4. **`/alertas`** — "Estado de las vías en la región Puno"
   - Tabla o tarjetas por ruta con el semáforo, incidentes activos y la hora de la última actualización. `revalidate = 30`.

5. **Utilidades de SEO** en `src/features/seo/`:
   - `buildRouteMetadata(route, city)` → `Metadata` con título, descripción (máx. 155 caracteres), `alternates.canonical`, Open Graph y Twitter.
   - `RouteJsonLd` con schema.org `BusTrip` (o `BoatTrip` para lacustre) + `BreadcrumbList` + `FAQPage`.
   - `CompanyJsonLd` con `Organization` y `AggregateRating`.
   - Componente `Breadcrumbs`.

6. **Imágenes Open Graph dinámicas**: `opengraph-image.tsx` en `/rutas/[ciudad]/[linea]` con el nombre de la ruta, origen → destino, tarifa y la marca PunoMóvil (colores del tema). Así se ve bien al compartir por WhatsApp.

7. **Mejorar `sitemap.ts`** con `lastModified`, `changeFrequency` y `priority` (rutas: 0.8, ciudades: 0.9, alertas: 0.7).

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/seo/` y `src/app/(public)/` (más `sitemap.ts`). No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; usa `REQUESTS.md` si necesitas algo.
- Todo el contenido principal debe ser **Server Component**. El mapa es el único componente cliente y va debajo del contenido.
- Un solo `<h1>` por página, jerarquía correcta de encabezados y HTML semántico (`main`, `article`, `nav`, `ol`).
- Textos naturales en español peruano, útiles para la persona; nada de relleno de palabras clave.
- No inventes datos oficiales: cada página muestra "Información referencial de demostración".
- `notFound()` para ciudades, rutas o empresas inexistentes.
- Rendimiento: sin dependencias pesadas en estas páginas; imágenes con `next/image`.
- Criterio de aceptación: `pnpm build` genera las páginas estáticas; el JSON-LD es válido (estructura de schema.org); cada página tiene título, descripción y canonical únicos; las páginas se leen bien con JavaScript desactivado (salvo el mapa).

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **Páginas generadas** (tabla: URL de ejemplo, título, descripción)
   - **Datos estructurados** (tipos schema.org usados por página)
   - **Pedidos en REQUESTS.md**
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

Metadata esperada para una ruta:
```ts
{
  title: 'Línea 12 Puno: paraderos, horario y tarifa',
  description: 'Línea 12 de Puno: del Terminal Terrestre a la Ciudad Universitaria UNA. 8 paraderos, pasaje S/ 1.00, pasa cada 6 min. Mira las combis en vivo.',
  alternates: { canonical: '/rutas/puno/linea-12' },
}
```

Preguntas frecuentes generadas desde los datos:
```
¿Cuánto cuesta la Línea 12 en Puno?
El pasaje referencial es S/ 1.00.

¿Cada cuánto pasa?
Aproximadamente cada 6 minutos, de 5:30 a. m. a 10:00 p. m.
```

Fragmento de JSON-LD:
```json
{
  "@context": "https://schema.org",
  "@type": "BusTrip",
  "name": "Línea 12 Puno",
  "departureBusStop": { "@type": "BusStop", "name": "Terminal Terrestre" },
  "arrivalBusStop": { "@type": "BusStop", "name": "Ciudad Universitaria UNA" },
  "provider": { "@type": "Organization", "name": "Titikaka Express (ficticia)" }
}
```
