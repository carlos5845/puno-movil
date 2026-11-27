import { computeRoadStatus } from "@/features/map";
import {
  INCIDENT_TYPE_LABELS,
  REPORT_CATEGORY_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  type AnyStatus,
} from "@/lib/constants";
import type {
  AIClassification,
  Company,
  CompanyStats,
  Driver,
  DriverStats,
  Incident,
  IncidentStatus,
  IncidentType,
  LostItem,
  LostItemStatus,
  PassengerReport,
  Rating,
  ReportCategory,
  ReportStatus,
  Route,
  Severity,
  Vehicle,
} from "@/lib/types";

export type TimeRange = "24h" | "72h" | "7d";

export type AdminFilters = {
  citySlug: string; // "all" o slug de ciudad
  companyId: string; // "all" o id de empresa
  timeRange: TimeRange;
};

export type InboxRecordKind = "incidente" | "reporte" | "objeto";

export type UnifiedInboxItem = {
  id: string;
  kind: InboxRecordKind;
  kindLabel: string;
  categoryLabel: string;
  severity: Severity;
  severityRank: number;
  vehicleId?: string;
  vehicleCode: string;
  routeId?: string;
  routeCode: string;
  routeName: string;
  description: string;
  ai?: AIClassification;
  status: IncidentStatus | ReportStatus | LostItemStatus;
  createdAt: string;
  photoUrl?: string;
  contact?: string;
  lat?: number;
  lng?: number;
  isLiveNew?: boolean;
};

export type AdminKpis = {
  activeIncidents: number;
  previousPeriodIncidents: number;
  incidentsDelta: number;
  pendingReports: number;
  averageStars: number;
  ratingsCount: number;
  returnedLostItems: number;
  totalLostItems: number;
  blockedRoutes: number;
  riskRoutes: number;
};

export type CategoryChartDatum = {
  category: ReportCategory;
  label: string;
  count: number;
};

export type RouteIncidentsDatum = {
  routeCode: string;
  routeName: string;
  bloqueo: number;
  accidente: number;
  congestion: number;
  clima: number;
  falla_mecanica: number;
  seguridad: number;
  otro: number;
  total: number;
};

export type HourlyActivityDatum = {
  hourLabel: string;
  hour: number;
  incidentes: number;
  reportes: number;
  total: number;
};

export type RatingDistributionDatum = {
  stars: number;
  label: string;
  count: number;
  fill: string;
};

const SEVERITY_RANK: Record<Severity, number> = {
  critica: 4,
  alta: 3,
  media: 2,
  baja: 1,
};

export function rangeToHours(range: TimeRange): number {
  if (range === "24h") return 24;
  if (range === "72h") return 72;
  return 168;
}

export function computeEntityScore(
  averageStars: number,
  reportsCount: number,
): number {
  const raw = Math.round(averageStars * 20 - reportsCount * 3);
  return Math.max(0, Math.min(100, raw));
}

export function formatRelativeTimeEs(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) {
    return "hace un momento";
  }
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "hace 1 día" : `hace ${days} días`;
}

export function filterAdminDataset(params: {
  filters: AdminFilters;
  routes: Route[];
  vehicles: Vehicle[];
  incidents: Incident[];
  reports: PassengerReport[];
  lostItems: LostItem[];
  ratings: Rating[];
  nowMs?: number;
}) {
  const { filters, routes, vehicles, incidents, reports, lostItems, ratings } =
    params;
  const nowMs = params.nowMs ?? Date.now();
  const windowMs = rangeToHours(filters.timeRange) * 60 * 60 * 1000;
  const cutoffMs = nowMs - windowMs;
  const prevCutoffMs = cutoffMs - windowMs;

  const filteredRoutes = routes.filter((r) => {
    if (filters.citySlug !== "all" && r.citySlug !== filters.citySlug) {
      return false;
    }
    if (filters.companyId !== "all" && r.companyId !== filters.companyId) {
      return false;
    }
    return true;
  });

  const routeIdSet = new Set(filteredRoutes.map((r) => r.id));
  const filteredVehicles = vehicles.filter((v) => routeIdSet.has(v.routeId));
  const vehicleIdSet = new Set(filteredVehicles.map((v) => v.id));

  const matchesScope = (vehicleId?: string, routeId?: string): boolean => {
    if (filters.citySlug === "all" && filters.companyId === "all") {
      return true;
    }
    if (routeId && routeIdSet.has(routeId)) return true;
    if (vehicleId && vehicleIdSet.has(vehicleId)) return true;
    return false;
  };

  const inWindow = (iso: string): boolean =>
    new Date(iso).getTime() >= cutoffMs;

  const inPreviousWindow = (iso: string): boolean => {
    const ts = new Date(iso).getTime();
    return ts >= prevCutoffMs && ts < cutoffMs;
  };

  const filteredIncidents = incidents.filter(
    (inc) => matchesScope(inc.vehicleId, inc.routeId) && inWindow(inc.createdAt),
  );
  const previousIncidents = incidents.filter(
    (inc) =>
      matchesScope(inc.vehicleId, inc.routeId) && inPreviousWindow(inc.createdAt),
  );
  const filteredReports = reports.filter(
    (rep) => matchesScope(rep.vehicleId) && inWindow(rep.createdAt),
  );
  const filteredLostItems = lostItems.filter(
    (item) => matchesScope(item.vehicleId) && inWindow(item.createdAt),
  );
  const filteredRatings = ratings.filter(
    (rat) => matchesScope(rat.vehicleId) && inWindow(rat.createdAt),
  );

  return {
    routes: filteredRoutes,
    vehicles: filteredVehicles,
    incidents: filteredIncidents,
    previousIncidents,
    reports: filteredReports,
    lostItems: filteredLostItems,
    ratings: filteredRatings,
  };
}

export function computeAdminKpis(params: {
  routes: Route[];
  incidents: Incident[];
  previousIncidents: Incident[];
  reports: PassengerReport[];
  lostItems: LostItem[];
  ratings: Rating[];
}): AdminKpis {
  const { routes, incidents, previousIncidents, reports, lostItems, ratings } =
    params;

  const activeIncidents = incidents.filter(
    (i) => i.status !== "resuelto",
  ).length;
  const previousPeriodIncidents = previousIncidents.length;
  const incidentsDelta = activeIncidents - previousPeriodIncidents;

  const pendingReports = reports.filter(
    (r) => r.status === "pendiente" || r.status === "en_atencion",
  ).length;

  const averageStars =
    ratings.length > 0
      ? Number(
          (
            ratings.reduce((acc, r) => acc + r.stars, 0) / ratings.length
          ).toFixed(1),
        )
      : 0;

  const returnedLostItems = lostItems.filter(
    (item) => item.status === "devuelto",
  ).length;

  let blockedRoutes = 0;
  let riskRoutes = 0;
  for (const route of routes) {
    const status = computeRoadStatus(route, incidents);
    if (status === "bloqueada") blockedRoutes += 1;
    else if (status === "riesgo") riskRoutes += 1;
  }

  return {
    activeIncidents,
    previousPeriodIncidents,
    incidentsDelta,
    pendingReports,
    averageStars,
    ratingsCount: ratings.length,
    returnedLostItems,
    totalLostItems: lostItems.length,
    blockedRoutes,
    riskRoutes,
  };
}

export function buildUnifiedInbox(params: {
  incidents: Incident[];
  reports: PassengerReport[];
  lostItems: LostItem[];
  vehicles: Vehicle[];
  routes: Route[];
  liveNewIncidentIds: Set<string>;
}): UnifiedInboxItem[] {
  const { incidents, reports, lostItems, vehicles, routes, liveNewIncidentIds } =
    params;
  const vehicleById = new Map(vehicles.map((v) => [v.id, v]));
  const routeById = new Map(routes.map((r) => [r.id, r]));

  const items: UnifiedInboxItem[] = [];

  for (const inc of incidents) {
    const veh = inc.vehicleId ? vehicleById.get(inc.vehicleId) : undefined;
    const route = inc.routeId
      ? routeById.get(inc.routeId)
      : veh
        ? routeById.get(veh.routeId)
        : undefined;

    items.push({
      id: inc.id,
      kind: "incidente",
      kindLabel: "Incidente",
      categoryLabel: INCIDENT_TYPE_LABELS[inc.type],
      severity: inc.severity,
      severityRank: SEVERITY_RANK[inc.severity],
      vehicleId: inc.vehicleId,
      vehicleCode: veh?.code ?? "Vía general",
      routeId: route?.id,
      routeCode: route?.code ?? "Región",
      routeName: route?.name ?? "Vía regional",
      description: inc.description,
      photoUrl: inc.photoUrl,
      status: inc.status,
      createdAt: inc.createdAt,
      lat: inc.lat,
      lng: inc.lng,
      isLiveNew: liveNewIncidentIds.has(inc.id),
    });
  }

  for (const rep of reports) {
    const veh = vehicleById.get(rep.vehicleId);
    const route = veh ? routeById.get(veh.routeId) : undefined;

    items.push({
      id: rep.id,
      kind: "reporte",
      kindLabel: "Reporte",
      categoryLabel: REPORT_CATEGORY_LABELS[rep.category],
      severity: rep.severity,
      severityRank: SEVERITY_RANK[rep.severity],
      vehicleId: rep.vehicleId,
      vehicleCode: veh?.code ?? rep.vehicleId,
      routeId: route?.id,
      routeCode: route?.code ?? "—",
      routeName: route?.name ?? "Ruta no especificada",
      description: rep.description,
      ai: rep.ai,
      status: rep.status,
      createdAt: rep.createdAt,
      photoUrl: rep.photoUrl,
    });
  }

  for (const lost of lostItems) {
    const veh = vehicleById.get(lost.vehicleId);
    const route = veh ? routeById.get(veh.routeId) : undefined;

    items.push({
      id: lost.id,
      kind: "objeto",
      kindLabel: "Objeto",
      categoryLabel: "Objeto olvidado",
      severity: "baja",
      severityRank: SEVERITY_RANK.baja,
      vehicleId: lost.vehicleId,
      vehicleCode: veh?.code ?? lost.vehicleId,
      routeId: route?.id,
      routeCode: route?.code ?? "—",
      routeName: route?.name ?? "Ruta no especificada",
      description: lost.description,
      status: lost.status,
      createdAt: lost.createdAt,
      photoUrl: lost.photoUrl,
      contact: lost.contact,
    });
  }

  // Incidentes nuevos en vivo arriba, luego gravedad (crítica primero) y fecha más reciente
  return items.sort((a, b) => {
    if (Boolean(a.isLiveNew) !== Boolean(b.isLiveNew)) {
      return a.isLiveNew ? -1 : 1;
    }
    if (b.severityRank !== a.severityRank) {
      return b.severityRank - a.severityRank;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function buildReportsByCategory(
  reports: PassengerReport[],
): CategoryChartDatum[] {
  const counts = new Map<ReportCategory, number>();
  for (const rep of reports) {
    counts.set(rep.category, (counts.get(rep.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => ({
      category,
      label: REPORT_CATEGORY_LABELS[category],
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function buildCategoryInsight(data: CategoryChartDatum[]): string {
  const total = data.reduce((acc, item) => acc + item.count, 0);
  const top = data[0];
  if (!top || total === 0) {
    return "No hay reportes de pasajeros en el periodo seleccionado.";
  }
  const pct = Math.round((top.count / total) * 100);
  return `La mayoría de los reportes son por ${top.label.toLowerCase()} (${pct} %).`;
}

export function buildIncidentsByRouteAndType(
  incidents: Incident[],
  routes: Route[],
): RouteIncidentsDatum[] {
  const routeById = new Map(routes.map((r) => [r.id, r]));
  const map = new Map<string, RouteIncidentsDatum>();

  for (const inc of incidents) {
    const route = inc.routeId ? routeById.get(inc.routeId) : undefined;
    const key = route?.code ?? "Vía";
    const existing = map.get(key) ?? {
      routeCode: key,
      routeName: route?.name ?? "Vía regional",
      bloqueo: 0,
      accidente: 0,
      congestion: 0,
      clima: 0,
      falla_mecanica: 0,
      seguridad: 0,
      otro: 0,
      total: 0,
    };
    const incType: IncidentType = inc.type;
    existing[incType] += 1;
    existing.total += 1;
    map.set(key, existing);
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function buildRouteIncidentsInsight(data: RouteIncidentsDatum[]): string {
  const top = data[0];
  if (!top) {
    return "No hay incidentes viales registrados en el periodo seleccionado.";
  }
  return `La ruta ${top.routeCode} concentra la mayor cantidad de incidentes (${top.total}).`;
}

export function buildHourlyActivity(
  incidents: Incident[],
  reports: PassengerReport[],
): HourlyActivityDatum[] {
  const buckets: HourlyActivityDatum[] = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    hourLabel: `${String(h).padStart(2, "0")}:00`,
    incidentes: 0,
    reportes: 0,
    total: 0,
  }));

  for (const inc of incidents) {
    const h = new Date(inc.createdAt).getHours();
    if (buckets[h]) {
      buckets[h].incidentes += 1;
      buckets[h].total += 1;
    }
  }
  for (const rep of reports) {
    const h = new Date(rep.createdAt).getHours();
    if (buckets[h]) {
      buckets[h].reportes += 1;
      buckets[h].total += 1;
    }
  }

  return buckets;
}

export function buildHourlyInsight(data: HourlyActivityDatum[]): string {
  let peak: HourlyActivityDatum | null = null;
  for (const item of data) {
    if (!peak || item.total > peak.total) {
      peak = item;
    }
  }
  if (!peak || peak.total === 0) {
    return "Sin actividad registrada por hora en este periodo.";
  }
  return `El pico de actividad ocurre alrededor de las ${peak.hourLabel} (${peak.total} eventos).`;
}

const STAR_COLORS: Record<number, string> = {
  5: "#0E7490",
  4: "#0D9488",
  3: "#F59E0B",
  2: "#EA580C",
  1: "#DC2626",
};

export function buildRatingDistribution(
  ratings: Rating[],
): RatingDistributionDatum[] {
  return [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    label: `${stars} ★`,
    count: ratings.filter((r) => r.stars === stars).length,
    fill: STAR_COLORS[stars] ?? "#64748B",
  }));
}

export function buildRatingInsight(data: RatingDistributionDatum[]): string {
  const total = data.reduce((acc, item) => acc + item.count, 0);
  if (total === 0) {
    return "Aún no hay calificaciones en el periodo seleccionado.";
  }
  const positive = data
    .filter((d) => d.stars >= 4)
    .reduce((acc, d) => acc + d.count, 0);
  const pct = Math.round((positive / total) * 100);
  return `${pct} % de las calificaciones son positivas (4 o 5 estrellas).`;
}

export type RankedDriver = DriverStats & {
  companyName: string;
  score: number;
  needsReview: boolean;
};

export type RankedCompany = CompanyStats & {
  slug: string;
  score: number;
};

export type SeverityBreakdownDatum = {
  severity: Severity;
  label: string;
  reportes: number;
  incidentes: number;
  total: number;
};

export function buildSeverityBreakdown(
  reports: PassengerReport[],
  incidents: Incident[],
): SeverityBreakdownDatum[] {
  const order: Severity[] = ["critica", "alta", "media", "baja"];
  return order.map((severity) => {
    const repCount = reports.filter((r) => r.severity === severity).length;
    const incCount = incidents.filter((i) => i.severity === severity).length;
    return {
      severity,
      label: SEVERITY_LABELS[severity],
      reportes: repCount,
      incidentes: incCount,
      total: repCount + incCount,
    };
  });
}

export function buildSeverityInsight(data: SeverityBreakdownDatum[]): string {
  const criticalAndHigh = data
    .filter((d) => d.severity === "critica" || d.severity === "alta")
    .reduce((acc, d) => acc + d.total, 0);
  const total = data.reduce((acc, d) => acc + d.total, 0);
  if (total === 0) {
    return "No hay reportes ni incidentes registrados en este periodo.";
  }
  const pct = Math.round((criticalAndHigh / total) * 100);
  return `${pct} % de los eventos registrados son de gravedad alta o crítica (${criticalAndHigh} de ${total}).`;
}

export function buildRankings(params: {
  driverStats: DriverStats[];
  companyStats: CompanyStats[];
  companies: Company[];
  drivers: Driver[];
  filters: AdminFilters;
}) {
  const { driverStats, companyStats, companies, filters } = params;
  const companyById = new Map(companies.map((c) => [c.id, c]));

  const rankedDrivers: RankedDriver[] = driverStats
    .filter((ds) => {
      const comp = companyById.get(ds.companyId);
      if (
        filters.citySlug !== "all" &&
        comp &&
        comp.citySlug !== filters.citySlug
      ) {
        return false;
      }
      if (filters.companyId !== "all" && ds.companyId !== filters.companyId) {
        return false;
      }
      return true;
    })
    .map((ds) => ({
      ...ds,
      companyName: companyById.get(ds.companyId)?.name ?? "Empresa regional",
      score: computeEntityScore(ds.averageStars, ds.reportsCount),
      needsReview: ds.criticalReportsCount >= 3,
    }))
    .sort((a, b) => b.score - a.score || b.averageStars - a.averageStars);

  const rankedCompanies: RankedCompany[] = companyStats
    .filter((cs) => {
      if (filters.citySlug !== "all" && cs.citySlug !== filters.citySlug) {
        return false;
      }
      if (filters.companyId !== "all" && cs.companyId !== filters.companyId) {
        return false;
      }
      return true;
    })
    .map((cs) => ({
      ...cs,
      slug: companyById.get(cs.companyId)?.slug ?? cs.companyId,
      score: computeEntityScore(cs.averageStars, cs.reportsCount),
    }))
    .sort((a, b) => b.score - a.score || b.averageStars - a.averageStars);

  return { rankedDrivers, rankedCompanies };
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportInboxToCsv(items: UnifiedInboxItem[]): string {
  const headers = [
    "ID",
    "Tipo",
    "Categoría",
    "Gravedad",
    "Unidad",
    "Ruta",
    "Descripción",
    "Estado",
    "Fecha",
  ];
  const rows = items.map((item) => [
    item.id,
    item.kindLabel,
    item.categoryLabel,
    SEVERITY_LABELS[item.severity],
    item.vehicleCode,
    item.routeCode,
    item.description,
    STATUS_LABELS[item.status as AnyStatus] ?? item.status,
    item.createdAt,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(","))
    .join("\n");
}
