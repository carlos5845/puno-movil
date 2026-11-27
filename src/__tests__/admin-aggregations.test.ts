import { describe, expect, it } from "vitest";
import { seed } from "@/data/seed";
import {
  buildCategoryInsight,
  buildReportsByCategory,
  buildSeverityBreakdown,
  computeAdminKpis,
  computeEntityScore,
  exportInboxToCsv,
} from "@/features/admin/lib/aggregations";

describe("M5 · Agregaciones y KPIs del panel Admin", () => {
  it("calcula el puntaje 0..100 con la fórmula calificación × 20 − reportes × 3", () => {
    expect(computeEntityScore(4.5, 2)).toBe(84);
    expect(computeEntityScore(5.0, 0)).toBe(100);
    expect(computeEntityScore(1.0, 15)).toBe(0);
  });

  it("calcula KPIs coherentes sobre el seed regional", () => {
    const kpis = computeAdminKpis({
      routes: seed.routes,
      incidents: seed.incidents,
      previousIncidents: [],
      reports: seed.reports,
      lostItems: seed.lostItems,
      ratings: seed.ratings,
    });

    expect(kpis.activeIncidents).toBeGreaterThan(0);
    expect(kpis.pendingReports).toBeGreaterThan(0);
    expect(kpis.averageStars).toBeGreaterThanOrEqual(1);
    expect(kpis.averageStars).toBeLessThanOrEqual(5);
    expect(kpis.totalLostItems).toBe(seed.lostItems.length);
  });

  it("genera conclusión automática para reportes por categoría y desglose por gravedad", () => {
    const byCat = buildReportsByCategory(seed.reports);
    const insight = buildCategoryInsight(byCat);
    expect(insight).toContain("%");

    const severity = buildSeverityBreakdown(seed.reports, seed.incidents);
    const total = severity.reduce((acc, row) => acc + row.total, 0);
    expect(total).toBe(seed.reports.length + seed.incidents.length);
  });

  it("exporta la bandeja filtrada a formato CSV con encabezados en español", () => {
    const csv = exportInboxToCsv([
      {
        id: "inc-01",
        kind: "incidente",
        kindLabel: "Incidente",
        categoryLabel: "Bloqueo / Paro",
        severity: "critica",
        severityRank: 4,
        vehicleCode: "DES-PRV-405",
        routeCode: "PRV-PD",
        routeName: "Puno – Desaguadero",
        description: "Bloqueo parcial",
        status: "en_atencion",
        createdAt: "2026-11-27T15:00:00.000Z",
      },
    ]);

    expect(csv).toContain('"ID","Tipo","Categoría"');
    expect(csv).toContain('"inc-01","Incidente","Bloqueo / Paro"');
  });
});
