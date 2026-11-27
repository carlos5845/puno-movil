# PROMPT 5 — Admin y analítica (M5)

> Ejecutar después de P0. Puede correr en paralelo con P1 a P4 y P6.

---

## ROL
Eres un Desarrollador Frontend Senior y diseñador de dashboards de datos, experto en Next.js 16, shadcn/ui, shadcn/ui Charts (Recharts) y TanStack Table. Construyes paneles claros que responden en segundos a las preguntas de un gestor: qué está pasando, dónde, quién y qué hago ahora.

## CONTEXTO
- Proyecto **PunoMóvil**: plataforma de transporte público para toda la región Puno (Perú). Lee primero `ARCHITECTURE.md`, `src/lib/types.ts` y `src/features/admin/README.md`.
- Usuario: administrador de una empresa de transporte o de la municipalidad. Necesita atender los reportes y ver la calidad del servicio.
- Datos disponibles en `@/lib/data`: `getIncidents`, `getReports`, `getLostItems`, `getRatings`, `getDriverStats`, `getCompanyStats`, `getRoutes`, `getVehicles`, `getDrivers`, `getCompanies`.
- Server Actions: `updateIncidentStatus`, `updateReportStatus`, `updateLostItemStatus`.
- Componentes de otros agentes (importa por nombre aunque sean placeholders):
  - `@/features/map`: `RegionMap` (con `showHeatmap`), `computeRoadStatus`, `RoadStatusLegend`
  - `@/features/realtime`: `useLiveIncidents(initial)`
  - `@/features/ai`: `AIClassificationBadge`

## TAREA
Construye `src/features/admin/` y la página `src/app/(app)/admin/page.tsx`. Exporta `AdminDashboard` desde `index.ts`.

1. **Filtros globales** (arriba): ciudad, empresa, rango de tiempo (24 h, 72 h, 7 días). Todos los componentes respetan los filtros.

2. **Tarjetas de KPIs**:
   - Incidentes activos (con variación frente al periodo anterior)
   - Reportes de pasajeros pendientes
   - Calificación promedio general (estrellas)
   - Objetos devueltos / total
   - Rutas bloqueadas o en riesgo (semáforo)

3. **Pestaña "Bandeja"** (TanStack Table):
   - Tabla unificada de incidentes, reportes de pasajeros y objetos olvidados, con columnas: tipo de registro, categoría o tipo, gravedad (`SeverityBadge`), unidad, ruta, descripción corta, clasificación IA (`AIClassificationBadge`), estado (`StatusBadge`), hace cuánto.
   - Ordenar, filtrar por tipo, estado y gravedad, búsqueda de texto y paginación.
   - Por defecto, ordenada por gravedad (crítica primero) y luego por fecha.
   - Al tocar una fila: panel lateral (`Sheet`) con el detalle completo, la foto de evidencia, la ubicación en un mini mapa y botones para cambiar el estado.
   - Los incidentes nuevos (de `useLiveIncidents`) aparecen arriba con un resaltado temporal y un toast.

4. **Pestaña "Mapa"**:
   - `RegionMap` con mapa de calor de incidentes, más marcadores de incidentes activos.
   - `RoadStatusLegend` y una lista de rutas con su estado.

5. **Pestaña "Analítica"** (shadcn/ui Charts):
   - Barras: reportes por categoría.
   - Barras apiladas: incidentes por ruta y tipo.
   - Línea: incidentes y reportes por hora del día (para ver las horas punta).
   - Dona: distribución de calificaciones de 1 a 5 estrellas.
   - Cada gráfico con título, una frase de conclusión automática ("La mayoría de los reportes son por cobro indebido (40 %)") y estado vacío.

6. **Pestaña "Ranking"**:
   - Top y bottom de conductores (`getDriverStats`): nombre, empresa, calificación, número de reportes, puntaje de 0 a 100 con barra de color.
   - Ranking de empresas (`getCompanyStats`) con enlace a su página pública `/empresas/[slug]`.
   - Etiqueta "⚠️ Requiere revisión" en conductores con 3 o más reportes de gravedad alta o crítica.

7. **Exportar CSV** de la tabla filtrada (generado en el cliente).

## RESTRICCIONES Y REGLAS
- Trabaja SOLO en `src/features/admin/` y `src/app/(app)/admin/`. No toques `lib/types.ts`, `lib/data/*` ni `data/seed.ts`; usa `REQUESTS.md` si necesitas algo.
- Carga los datos iniciales en el servidor (Server Component) y pásalos como props a los componentes cliente.
- Los cálculos de agregación van en funciones puras en `features/admin/lib/aggregations.ts`, con tipos estrictos.
- Colores coherentes con `@/lib/constants` (gravedad, estado y semáforo). No uses solo el color para transmitir información: añade texto o ícono.
- Responsive: en celular las pestañas se apilan y la tabla pasa a tarjetas.
- No muestres datos personales de pasajeros salvo el contacto de objetos olvidados en el detalle.
- Textos en español. TypeScript estricto.
- Criterio de aceptación: `pnpm lint` y `pnpm build` pasan; con el seed se ven los KPIs, la tabla con filtros, el detalle con cambio de estado, el mapa de calor, los 4 gráficos y los rankings; todo sin Supabase.

## FORMATO DE SALIDA
1. Crea los archivos en el proyecto.
2. Responde con un informe en Markdown:
   - **Resumen**
   - **Archivos creados**
   - **Indicadores y gráficos** (tabla: nombre, fórmula o fuente, pestaña)
   - **Pedidos en REQUESTS.md**
   - **Checklist de aceptación** ✅ / ❌

## EJEMPLOS

KPIs esperados:
```
[ 🚨 4 incidentes activos  ▲ 2 vs. ayer ] [ 📝 7 reportes pendientes ] [ ⭐ 3.8 / 5 ] [ 🎒 4 / 6 devueltos ] [ 🔴 1 vía bloqueada · 🟡 2 en riesgo ]
```

Fila de la bandeja:
```
| Incidente | Bloqueo | 🔴 Alta | PUN-PJ-002 | Puno–Juliaca | "Bloqueo con piedras en la salida…" | IA 92 % | Reportado | hace 3 min |
```

Conclusión automática de un gráfico:
```ts
buildInsight(reportsByCategory) // → "La mayoría de los reportes son por cobro indebido (40 %)."
```
