"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  CategoryChartDatum,
  HourlyActivityDatum,
  RatingDistributionDatum,
  RouteIncidentsDatum,
  SeverityBreakdownDatum,
} from "./lib/aggregations";

type AdminAnalyticsTabProps = {
  reportsByCategory: CategoryChartDatum[];
  categoryInsight: string;
  incidentsByRoute: RouteIncidentsDatum[];
  routeIncidentsInsight: string;
  hourlyActivity: HourlyActivityDatum[];
  hourlyInsight: string;
  ratingDistribution: RatingDistributionDatum[];
  ratingInsight: string;
  severityBreakdown: SeverityBreakdownDatum[];
  severityInsight: string;
};

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
      {message}
    </div>
  );
}

export function AdminAnalyticsTab({
  reportsByCategory,
  categoryInsight,
  incidentsByRoute,
  routeIncidentsInsight,
  hourlyActivity,
  hourlyInsight,
  ratingDistribution,
  ratingInsight,
  severityBreakdown,
  severityInsight,
}: AdminAnalyticsTabProps) {
  const totalRatings = ratingDistribution.reduce((a, b) => a + b.count, 0);
  const totalHourly = hourlyActivity.reduce((a, b) => a + b.total, 0);
  const totalSeverity = severityBreakdown.reduce((a, b) => a + b.total, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* 1. Barras: Reportes por categoría */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Reportes de pasajeros por categoría
          </CardTitle>
          <p className="text-xs font-medium text-primary">{categoryInsight}</p>
        </CardHeader>
        <CardContent>
          {reportsByCategory.length === 0 ? (
            <ChartEmpty message="Sin reportes para el periodo y filtros elegidos." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={reportsByCategory}
                  margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Reportes"
                    fill="#0E7490"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Barras apiladas: Incidentes por ruta y tipo */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Incidentes por ruta y tipo
          </CardTitle>
          <p className="text-xs font-medium text-primary">
            {routeIncidentsInsight}
          </p>
        </CardHeader>
        <CardContent>
          {incidentsByRoute.length === 0 ? (
            <ChartEmpty message="Sin incidentes viales para los filtros actuales." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={incidentsByRoute}
                  margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="routeCode" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="bloqueo"
                    name="Bloqueo"
                    stackId="a"
                    fill="#DC2626"
                  />
                  <Bar
                    dataKey="accidente"
                    name="Accidente"
                    stackId="a"
                    fill="#EA580C"
                  />
                  <Bar
                    dataKey="congestion"
                    name="Congestión"
                    stackId="a"
                    fill="#D97706"
                  />
                  <Bar
                    dataKey="clima"
                    name="Clima"
                    stackId="a"
                    fill="#0284C7"
                  />
                  <Bar
                    dataKey="falla_mecanica"
                    name="Falla mecánica"
                    stackId="a"
                    fill="#0D9488"
                  />
                  <Bar
                    dataKey="seguridad"
                    name="Seguridad"
                    stackId="a"
                    fill="#7C3AED"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Línea: Incidentes y reportes por hora del día */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Actividad por hora del día (horas punta)
          </CardTitle>
          <p className="text-xs font-medium text-primary">{hourlyInsight}</p>
        </CardHeader>
        <CardContent>
          {totalHourly === 0 ? (
            <ChartEmpty message="Sin eventos registrados por hora en este periodo." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={hourlyActivity}
                  margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="hourLabel"
                    tick={{ fontSize: 10 }}
                    interval={2}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="incidentes"
                    name="Incidentes"
                    stroke="#DC2626"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="reportes"
                    name="Reportes"
                    stroke="#0E7490"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Dona: Distribución de calificaciones (1 a 5 estrellas) */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Distribución de calificaciones (1 a 5 estrellas)
          </CardTitle>
          <p className="text-xs font-medium text-primary">{ratingInsight}</p>
        </CardHeader>
        <CardContent>
          {totalRatings === 0 ? (
            <ChartEmpty message="Aún no hay calificaciones en este periodo." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ratingDistribution}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {ratingDistribution.map((entry) => (
                      <Cell key={entry.label} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Barras agrupadas: Reportes e incidentes por gravedad */}
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Reportes e incidentes por nivel de gravedad
          </CardTitle>
          <p className="text-xs font-medium text-primary">{severityInsight}</p>
        </CardHeader>
        <CardContent>
          {totalSeverity === 0 ? (
            <ChartEmpty message="Sin reportes ni incidentes en este periodo." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={severityBreakdown}
                  margin={{ top: 8, right: 16, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="reportes"
                    name="Reportes de pasajeros"
                    fill="#0E7490"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="incidentes"
                    name="Incidentes viales"
                    fill="#DC2626"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
