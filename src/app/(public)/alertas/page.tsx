import { cacheLife } from "next/cache";
import Link from "next/link";
import { ArrowRight, Clock, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  computeRoadStatus,
  RegionMap,
  RoadStatusLegend,
} from "@/features/map";
import { Breadcrumbs, buildAlertsMetadata } from "@/features/seo";
import { INCIDENT_TYPE_LABELS, TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import { getIncidents, getRoutes } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 30 });
  const incidents = await getIncidents();
  const activeCount = incidents.filter((i) => i.status !== "resuelto").length;
  return buildAlertsMetadata(activeCount);
}

async function getAlertsPageData() {
  "use cache";
  cacheLife({ revalidate: 30 });

  const [routes, incidents] = await Promise.all([getRoutes(), getIncidents()]);
  const updatedAt = new Date().toLocaleString("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return { routes, incidents, updatedAt };
}

export default async function AlertasPublicPage() {
  const { routes, incidents, updatedAt } = await getAlertsPageData();
  const activeIncidents = incidents.filter((i) => i.status !== "resuelto");

  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/" },
          { label: "Alertas y estado de vías" },
        ]}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Estado de las vías en la región Puno
          </h1>
          <Link
            href="/pasajero"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Ver combis en vivo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          Última actualización: {updatedAt} (se actualiza cada 30 s)
        </p>

        <RoadStatusLegend routes={routes} incidents={incidents} />
      </header>

      {/* Semáforo por ruta */}
      <section aria-labelledby="semaforo-rutas-heading" className="space-y-3">
        <h2
          id="semaforo-rutas-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Semáforo por ruta ({routes.length})
        </h2>

        <div className="grid gap-3 md:grid-cols-2">
          {routes.map((route) => {
            const roadStatus = computeRoadStatus(route, incidents);
            const routeActiveCount = activeIncidents.filter(
              (i) => i.routeId === route.id,
            ).length;

            return (
              <Link
                key={route.id}
                href={`/rutas/${route.citySlug}/${route.slug}`}
                className="group block"
              >
                <Card className="h-full transition-colors group-hover:border-primary/60">
                  <CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: route.color }}
                          aria-hidden="true"
                        />
                        <span className="font-bold text-foreground">
                          {route.code}
                        </span>
                        <Badge variant="outline" className="text-[11px]">
                          {TRANSPORT_TYPE_LABELS[route.type]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {route.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {routeActiveCount}{" "}
                        {routeActiveCount === 1
                          ? "incidente activo"
                          : "incidentes activos"}
                      </p>
                    </div>
                    <StatusBadge status={roadStatus} />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Incidentes activos */}
      <section aria-labelledby="incidentes-activos-heading" className="space-y-3">
        <h2
          id="incidentes-activos-heading"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground"
        >
          <ShieldAlert className="size-5 text-amber-600" aria-hidden="true" />
          Incidentes activos ({activeIncidents.length})
        </h2>

        {activeIncidents.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              Todas las vías monitoreadas se encuentran libres en este momento.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {activeIncidents.map((inc) => (
              <Card key={inc.id}>
                <CardContent className="space-y-2 p-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">
                      {INCIDENT_TYPE_LABELS[inc.type]}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={inc.severity} />
                      <StatusBadge status={inc.status} />
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {inc.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Mapa regional debajo del contenido */}
      <section aria-labelledby="mapa-alertas-heading" className="space-y-3">
        <h2
          id="mapa-alertas-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Mapa regional de alertas viales
        </h2>
        <RegionMap
          routes={routes}
          incidents={incidents}
          focus="routes"
          showStops={false}
          showRoadStatus
          className="h-[440px]"
        />
      </section>

      <p className="border-t border-border pt-4 text-xs text-muted-foreground">
        Información referencial de demostración. Las alertas viales mostradas en
        PunoMóvil corresponden a reportes de prueba.
      </p>
    </article>
  );
}
