"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Filter,
  Flame,
  Inbox,
  Map as MapIcon,
  QrCode,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  computeRoadStatus,
  RegionMap,
  RoadStatusLegend,
} from "@/features/map";
import { LiveIndicator, useLiveIncidents } from "@/features/realtime";
import { INCIDENT_TYPE_LABELS, TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import {
  resetDemoData,
  updateIncidentStatus,
  updateLostItemStatus,
  updateReportStatus,
} from "@/lib/data/actions";
import type {
  City,
  Company,
  CompanyStats,
  Driver,
  DriverStats,
  Incident,
  IncidentStatus,
  LostItem,
  LostItemStatus,
  PassengerReport,
  Rating,
  ReportStatus,
  Route,
  Vehicle,
} from "@/lib/types";
import { AdminAnalyticsTab } from "./AdminAnalyticsTab";
import { AdminInboxTab } from "./AdminInboxTab";
import { AdminKpiCards } from "./AdminKpiCards";
import { AdminRankingTab } from "./AdminRankingTab";
import {
  buildCategoryInsight,
  buildHourlyActivity,
  buildHourlyInsight,
  buildIncidentsByRouteAndType,
  buildRankings,
  buildRatingDistribution,
  buildRatingInsight,
  buildReportsByCategory,
  buildRouteIncidentsInsight,
  buildSeverityBreakdown,
  buildSeverityInsight,
  buildUnifiedInbox,
  computeAdminKpis,
  filterAdminDataset,
  type AdminFilters,
  type TimeRange,
  type UnifiedInboxItem,
} from "./lib/aggregations";

export type AdminDashboardProps = {
  cities: City[];
  companies: Company[];
  routes: Route[];
  vehicles: Vehicle[];
  drivers: Driver[];
  ratings: Rating[];
  initialReports: PassengerReport[];
  initialLostItems: LostItem[];
  initialIncidents: Incident[];
  driverStats: DriverStats[];
  companyStats: CompanyStats[];
  usingSupabase?: boolean;
};

export function AdminDashboard({
  cities,
  companies,
  routes,
  vehicles,
  drivers,
  ratings,
  initialReports,
  initialLostItems,
  initialIncidents,
  driverStats,
  companyStats,
  usingSupabase = false,
}: AdminDashboardProps) {
  const router = useRouter();
  const [resetting, setResetting] = useState(false);
  const [filters, setFilters] = useState<AdminFilters>({
    citySlug: "all",
    companyId: "all",
    timeRange: "72h",
  });
  const [reports, setReports] = useState<PassengerReport[]>(initialReports);
  const [lostItems, setLostItems] = useState<LostItem[]>(initialLostItems);
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, IncidentStatus>
  >({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const {
    incidents: liveRawIncidents,
    connected,
    mode,
  } = useLiveIncidents(initialIncidents);
  const initialIncidentIds = useMemo(
    () => new Set(initialIncidents.map((i) => i.id)),
    [initialIncidents],
  );
  const toastedIdsRef = useRef<Set<string>>(
    new Set(initialIncidents.map((i) => i.id)),
  );

  // Notifica al admin cuando llega un incidente nuevo en vivo
  useEffect(() => {
    for (const inc of liveRawIncidents) {
      if (toastedIdsRef.current.has(inc.id)) continue;
      toastedIdsRef.current.add(inc.id);
      toast.warning(
        `Nuevo incidente en vivo (${INCIDENT_TYPE_LABELS[inc.type]}): ${inc.description}`,
      );
    }
  }, [liveRawIncidents]);

  const incidents = useMemo(
    () =>
      liveRawIncidents.map((inc) =>
        statusOverrides[inc.id]
          ? { ...inc, status: statusOverrides[inc.id] }
          : inc,
      ),
    [liveRawIncidents, statusOverrides],
  );

  const liveNewIncidentIds = useMemo(() => {
    const set = new Set<string>();
    for (const inc of incidents) {
      if (!initialIncidentIds.has(inc.id)) {
        set.add(inc.id);
      }
    }
    return set;
  }, [incidents, initialIncidentIds]);

  const scoped = useMemo(
    () =>
      filterAdminDataset({
        filters,
        routes,
        vehicles,
        incidents,
        reports,
        lostItems,
        ratings,
      }),
    [filters, incidents, lostItems, ratings, reports, routes, vehicles],
  );

  const kpis = useMemo(
    () =>
      computeAdminKpis({
        routes: scoped.routes,
        incidents: scoped.incidents,
        previousIncidents: scoped.previousIncidents,
        reports: scoped.reports,
        lostItems: scoped.lostItems,
        ratings: scoped.ratings,
      }),
    [scoped],
  );

  const inboxItems = useMemo(
    () =>
      buildUnifiedInbox({
        incidents: scoped.incidents,
        reports: scoped.reports,
        lostItems: scoped.lostItems,
        vehicles,
        routes,
        liveNewIncidentIds,
      }),
    [
      liveNewIncidentIds,
      routes,
      scoped.incidents,
      scoped.lostItems,
      scoped.reports,
      vehicles,
    ],
  );

  const reportsByCategory = useMemo(
    () => buildReportsByCategory(scoped.reports),
    [scoped.reports],
  );
  const incidentsByRoute = useMemo(
    () => buildIncidentsByRouteAndType(scoped.incidents, scoped.routes),
    [scoped.incidents, scoped.routes],
  );
  const hourlyActivity = useMemo(
    () => buildHourlyActivity(scoped.incidents, scoped.reports),
    [scoped.incidents, scoped.reports],
  );
  const ratingDistribution = useMemo(
    () => buildRatingDistribution(scoped.ratings),
    [scoped.ratings],
  );
  const severityBreakdown = useMemo(
    () => buildSeverityBreakdown(scoped.reports, scoped.incidents),
    [scoped.incidents, scoped.reports],
  );

  const rankings = useMemo(
    () =>
      buildRankings({
        driverStats,
        companyStats,
        companies,
        drivers,
        filters,
      }),
    [companies, companyStats, driverStats, drivers, filters],
  );

  async function handleUpdateStatus(
    item: UnifiedInboxItem,
    nextStatus: IncidentStatus | ReportStatus | LostItemStatus,
  ) {
    setUpdatingId(item.id);
    try {
      if (item.kind === "incidente") {
        const updated = await updateIncidentStatus(
          item.id,
          nextStatus as IncidentStatus,
        );
        if (updated) {
          setStatusOverrides((prev) => ({
            ...prev,
            [item.id]: updated.status,
          }));
          toast.success("Estado del incidente actualizado.");
        }
      } else if (item.kind === "reporte") {
        const updated = await updateReportStatus(
          item.id,
          nextStatus as ReportStatus,
        );
        if (updated) {
          setReports((prev) =>
            prev.map((r) => (r.id === updated.id ? updated : r)),
          );
          toast.success("Estado del reporte actualizado.");
        }
      } else {
        const updated = await updateLostItemStatus(
          item.id,
          nextStatus as LostItemStatus,
        );
        if (updated) {
          setLostItems((prev) =>
            prev.map((l) => (l.id === updated.id ? updated : l)),
          );
          toast.success("Estado del objeto actualizado.");
        }
      }
    } catch {
      toast.error("No se pudo actualizar el estado.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      await resetDemoData();
      setStatusOverrides({});
      toast.success("Datos de demostración restaurados al estado inicial.");
      router.refresh();
    } catch {
      toast.error("No se pudo reiniciar la demo.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Encabezado y filtros globales */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Panel Administrativo · Región Puno
            </h1>
            <LiveIndicator connected={connected} mode={mode} />
          </div>
          <p className="text-sm text-muted-foreground">
            Monitoreo en vivo, atención de reportes, mapa de calor y desempeño
            de flotas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2">
          <Link
            href="/dev/qr"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-secondary/50 px-2.5 text-xs font-semibold text-primary hover:bg-secondary"
          >
            <QrCode className="size-3.5" aria-hidden="true" />
            QR unidades
          </Link>
          {!usingSupabase ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={resetting}
              onClick={() => void handleResetDemo()}
              title="Restaurar los datos semilla locales de demostración"
              className="h-9 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {resetting ? "Reiniciando..." : "Reiniciar demo"}
            </Button>
          ) : null}
          <Filter
            className="ml-1 size-4 text-muted-foreground"
            aria-hidden="true"
          />

          <select
            aria-label="Filtrar por ciudad"
            value={filters.citySlug}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, citySlug: e.target.value }))
            }
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-semibold"
          >
            <option value="all">Todas las ciudades</option>
            {cities.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por empresa"
            value={filters.companyId}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, companyId: e.target.value }))
            }
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-semibold"
          >
            <option value="all">Todas las empresas</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por periodo"
            value={filters.timeRange}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                timeRange: e.target.value as TimeRange,
              }))
            }
            className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-semibold"
          >
            <option value="24h">Últimas 24 h</option>
            <option value="72h">Últimas 72 h</option>
            <option value="7d">Últimos 7 días</option>
          </select>
        </div>
      </div>

      {/* KPIs */}
      <AdminKpiCards kpis={kpis} />

      {/* Pestañas principales */}
      <Tabs defaultValue="bandeja" className="space-y-4">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
          <TabsTrigger value="bandeja" className="min-h-11 gap-1.5">
            <Inbox className="size-4" aria-hidden="true" />
            Bandeja ({inboxItems.length})
          </TabsTrigger>
          <TabsTrigger value="mapa" className="min-h-11 gap-1.5">
            <MapIcon className="size-4" aria-hidden="true" />
            Mapa de calor
          </TabsTrigger>
          <TabsTrigger value="analitica" className="min-h-11 gap-1.5">
            <BarChart3 className="size-4" aria-hidden="true" />
            Analítica
          </TabsTrigger>
          <TabsTrigger value="ranking" className="min-h-11 gap-1.5">
            <Award className="size-4" aria-hidden="true" />
            Ranking
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bandeja">
          <AdminInboxTab
            items={inboxItems}
            routes={routes}
            updatingId={updatingId}
            onUpdateStatus={handleUpdateStatus}
          />
        </TabsContent>

        <TabsContent value="mapa" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Flame className="size-4 text-orange-600" aria-hidden="true" />
              Mapa de calor de incidentes y semáforo regional
            </span>
            <RoadStatusLegend
              routes={scoped.routes}
              incidents={scoped.incidents}
            />
          </div>

          <RegionMap
            routes={scoped.routes}
            incidents={scoped.incidents}
            focus="routes"
            showHeatmap
            showStops={false}
            showRoadStatus
            className="h-[480px]"
          />

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {scoped.routes.map((route) => {
              const status = computeRoadStatus(route, scoped.incidents);
              return (
                <Card key={route.id}>
                  <CardContent className="flex items-center justify-between gap-2 p-3.5 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: route.color }}
                          aria-hidden="true"
                        />
                        <span className="font-bold text-foreground">
                          {route.code}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {TRANSPORT_TYPE_LABELS[route.type]}
                        </Badge>
                      </div>
                      <p className="line-clamp-1 text-muted-foreground">
                        {route.name}
                      </p>
                    </div>
                    <StatusBadge status={status} />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analitica">
          <AdminAnalyticsTab
            reportsByCategory={reportsByCategory}
            categoryInsight={buildCategoryInsight(reportsByCategory)}
            incidentsByRoute={incidentsByRoute}
            routeIncidentsInsight={buildRouteIncidentsInsight(incidentsByRoute)}
            hourlyActivity={hourlyActivity}
            hourlyInsight={buildHourlyInsight(hourlyActivity)}
            ratingDistribution={ratingDistribution}
            ratingInsight={buildRatingInsight(ratingDistribution)}
            severityBreakdown={severityBreakdown}
            severityInsight={buildSeverityInsight(severityBreakdown)}
          />
        </TabsContent>

        <TabsContent value="ranking">
          <AdminRankingTab
            rankedDrivers={rankings.rankedDrivers}
            rankedCompanies={rankings.rankedCompanies}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
