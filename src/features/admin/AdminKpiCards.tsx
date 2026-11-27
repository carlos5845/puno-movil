"use client";

import {
  AlertTriangle,
  Backpack,
  FileWarning,
  ShieldAlert,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { AdminKpis } from "./lib/aggregations";

type AdminKpiCardsProps = {
  kpis: AdminKpis;
};

export function AdminKpiCards({ kpis }: AdminKpiCardsProps) {
  const deltaUp = kpis.incidentsDelta > 0;
  const deltaLabel =
    kpis.incidentsDelta === 0
      ? "Sin cambio vs. periodo anterior"
      : `${deltaUp ? "+" : ""}${kpis.incidentsDelta} vs. periodo anterior`;

  return (
    <section
      aria-label="Indicadores clave de gestión"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
    >
      <Card>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Incidentes activos</span>
            <ShieldAlert className="size-4 text-red-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {kpis.activeIncidents}
          </p>
          <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            {deltaUp ? (
              <TrendingUp className="size-3 text-red-600" aria-hidden="true" />
            ) : (
              <TrendingDown
                className="size-3 text-emerald-600"
                aria-hidden="true"
              />
            )}
            <span>{deltaLabel}</span>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Reportes pendientes</span>
            <FileWarning className="size-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {kpis.pendingReports}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Pendientes o en atención
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Calificación general</span>
            <Star
              className="size-4 fill-amber-400 text-amber-500"
              aria-hidden="true"
            />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {kpis.averageStars > 0 ? `${kpis.averageStars.toFixed(1)} / 5` : "—"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {kpis.ratingsCount} calificaciones
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Objetos devueltos</span>
            <Backpack className="size-4 text-primary" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {kpis.returnedLostItems} / {kpis.totalLostItems}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Recuperados y entregados
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-1 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Semáforo de rutas</span>
            <AlertTriangle
              className="size-4 text-orange-600"
              aria-hidden="true"
            />
          </div>
          <p className="text-lg font-extrabold text-foreground">
            {kpis.blockedRoutes} bloq. · {kpis.riskRoutes} riesgo
          </p>
          <p className="text-[11px] text-muted-foreground">
            Rutas afectadas por incidentes
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
