"use client";

import Link from "next/link";
import { AlertTriangle, Award, Building2, ExternalLink } from "lucide-react";
import { StarRating } from "@/components/shared/StarRating";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RankedCompany, RankedDriver } from "./lib/aggregations";

type AdminRankingTabProps = {
  rankedDrivers: RankedDriver[];
  rankedCompanies: RankedCompany[];
};

function ScoreBar({ score }: { score: number }) {
  const barColor =
    score >= 75
      ? "bg-emerald-600"
      : score >= 50
        ? "bg-amber-500"
        : "bg-red-600";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Puntaje</span>
        <strong className="text-foreground">{score} / 100</strong>
      </div>
      <div
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function AdminRankingTab({
  rankedDrivers,
  rankedCompanies,
}: AdminRankingTabProps) {
  const topDrivers = rankedDrivers.slice(0, 5);
  const bottomDrivers = [...rankedDrivers].reverse().slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Ranking de empresas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="size-4 text-primary" aria-hidden="true" />
            Ranking de empresas de transporte ({rankedCompanies.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {rankedCompanies.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Sin empresas para el filtro seleccionado.
            </p>
          ) : (
            rankedCompanies.map((company, idx) => (
              <div
                key={company.companyId}
                className="space-y-2.5 rounded-xl border border-border p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="secondary" className="mb-1 text-[11px]">
                      Puesto #{idx + 1}
                    </Badge>
                    <p className="text-sm font-bold text-foreground">
                      {company.companyName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {company.routesCount} rutas · {company.vehiclesCount}{" "}
                      unidades · {company.reportsCount} reportes
                    </p>
                  </div>

                  <Link
                    href={`/empresas/${company.slug}`}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-secondary/40"
                  >
                    Página pública
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <StarRating
                    value={company.averageStars}
                    readOnly
                    size="sm"
                  />
                  <span className="font-semibold">
                    {company.averageStars.toFixed(1)}
                  </span>
                  <span className="text-muted-foreground">
                    ({company.ratingsCount} calif.)
                  </span>
                </div>

                <ScoreBar score={company.score} />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Top y Bottom Conductores */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="size-4 text-emerald-600" aria-hidden="true" />
              Mejores conductores (Top {topDrivers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topDrivers.map((driver, idx) => (
              <div
                key={driver.driverId}
                className="space-y-2 rounded-xl border border-border p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      #{idx + 1} · {driver.driverName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {driver.companyName} · {driver.reportsCount} reportes
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StarRating
                      value={driver.averageStars}
                      readOnly
                      size="sm"
                    />
                    <span className="text-xs font-bold">
                      {driver.averageStars.toFixed(1)}
                    </span>
                  </div>
                </div>
                <ScoreBar score={driver.score} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle
                className="size-4 text-red-600"
                aria-hidden="true"
              />
              Conductores con prioridad de seguimiento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {bottomDrivers.map((driver) => (
              <div
                key={driver.driverId}
                className="space-y-2 rounded-xl border border-border p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {driver.driverName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {driver.companyName} · {driver.reportsCount} reportes (
                      {driver.criticalReportsCount} graves)
                    </p>
                  </div>
                  {driver.needsReview ? (
                    <Badge
                      variant="outline"
                      className="border-red-300 bg-red-100 text-red-900"
                    >
                      ⚠️ Requiere revisión
                    </Badge>
                  ) : null}
                </div>
                <ScoreBar score={driver.score} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
