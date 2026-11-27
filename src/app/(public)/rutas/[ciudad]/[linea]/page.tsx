import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Clock,
  Coins,
  MapPin,
} from "lucide-react";
import type { Metadata } from "next";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeRoadStatus, RegionMap } from "@/features/map";
import {
  Breadcrumbs,
  buildRouteFaqs,
  buildRouteMetadata,
  RouteJsonLd,
} from "@/features/seo";
import { INCIDENT_TYPE_LABELS, TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import {
  getCityBySlug,
  getCompanies,
  getIncidents,
  getRouteBySlug,
  getRoutes,
} from "@/lib/data";

type LineaPageProps = {
  params: Promise<{ ciudad: string; linea: string }>;
};

export async function generateStaticParams() {
  const routes = await getRoutes();
  return routes.map((route) => ({
    ciudad: route.citySlug,
    linea: route.slug,
  }));
}

export async function generateMetadata({
  params,
}: LineaPageProps): Promise<Metadata> {
  const { ciudad, linea } = await params;
  return getCachedRouteMetadata(ciudad, linea);
}

async function getCachedRouteMetadata(
  ciudad: string,
  linea: string,
): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 60 });
  const [city, route] = await Promise.all([
    getCityBySlug(ciudad),
    getRouteBySlug(ciudad, linea),
  ]);
  if (!city || !route) return {};
  return buildRouteMetadata(route, city);
}

async function getRoutePageData(ciudad: string, linea: string) {
  "use cache";
  cacheLife({ revalidate: 60 });

  const [city, route, companies, incidents] = await Promise.all([
    getCityBySlug(ciudad),
    getRouteBySlug(ciudad, linea),
    getCompanies(),
    getIncidents(),
  ]);

  if (!city || !route) return null;

  const company = companies.find((c) => c.id === route.companyId) ?? null;
  const routeIncidents = incidents.filter(
    (inc) => inc.status !== "resuelto" && inc.routeId === route.id,
  );

  return { city, route, company, incidents, routeIncidents };
}

export default async function LineaDetailPage({ params }: LineaPageProps) {
  const { ciudad, linea } = await params;
  const data = await getRoutePageData(ciudad, linea);

  if (!data) {
    notFound();
  }

  const { city, route, company, incidents, routeIncidents } = data;
  const roadStatus = computeRoadStatus(route, incidents);
  const faqs = buildRouteFaqs(route, city);
  const orderedStops = [...route.stops].sort((a, b) => a.order - b.order);

  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <RouteJsonLd route={route} city={city} company={company} />

      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/" },
          { label: `Rutas en ${city.name}`, href: `/rutas/${city.slug}` },
          { label: route.code },
        ]}
      />

      {/* Encabezado principal */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            style={{ backgroundColor: route.color }}
            className="text-white"
          >
            {route.code}
          </Badge>
          <Badge variant="outline">{TRANSPORT_TYPE_LABELS[route.type]}</Badge>
          <StatusBadge status={roadStatus} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {route.name}: paraderos, horario y tarifa
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/pasajero"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
          >
            Ver combis en vivo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {company ? (
            <Link
              href={`/empresas/${company.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:border-primary/60"
            >
              <Building2 className="size-4 text-primary" aria-hidden="true" />
              {company.name}
            </Link>
          ) : null}
        </div>
      </header>

      {/* Ficha rápida de tarifa, frecuencia y horario */}
      <section
        aria-label="Datos clave de la ruta"
        className="grid gap-3 sm:grid-cols-3"
      >
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Coins className="size-5 text-amber-600" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">Pasaje referencial</p>
              <p className="text-lg font-bold text-foreground">
                S/ {route.fare.toFixed(2)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Clock className="size-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">Frecuencia</p>
              <p className="text-lg font-bold text-foreground">
                Cada {route.frequencyMin} min
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <MapPin className="size-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs text-muted-foreground">Horario habitual</p>
              <p className="text-lg font-bold text-foreground">
                {route.schedule}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Alertas activas en esta ruta */}
      {routeIncidents.length > 0 ? (
        <section aria-labelledby="incidentes-ruta-heading" className="space-y-3">
          <h2
            id="incidentes-ruta-heading"
            className="flex items-center gap-2 text-lg font-bold text-foreground"
          >
            <AlertTriangle
              className="size-5 text-amber-600"
              aria-hidden="true"
            />
            Incidentes activos en esta ruta ({routeIncidents.length})
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {routeIncidents.map((inc) => (
              <Card key={inc.id} className="border-amber-200 bg-amber-50/40">
                <CardContent className="space-y-1.5 p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      {INCIDENT_TYPE_LABELS[inc.type]}
                    </span>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {inc.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {/* Paraderos ordenados (HTML semántico indexable sin JS) */}
      <section aria-labelledby="paraderos-heading" className="space-y-3">
        <h2
          id="paraderos-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Paraderos en orden ({orderedStops.length})
        </h2>
        <Card>
          <CardContent className="p-5">
            <ol className="relative space-y-4 border-l-2 border-primary/30 pl-5">
              {orderedStops.map((stop) => (
                <li key={stop.id} className="relative">
                  <span
                    className="absolute -left-[27px] top-1 flex size-5 items-center justify-center rounded-full border-2 border-primary bg-background text-[10px] font-bold text-primary"
                    aria-hidden="true"
                  >
                    {stop.order}
                  </span>
                  <p className="text-sm font-semibold text-foreground">
                    {stop.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Paradero #{stop.order} · Coordenadas referenciales (
                    {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)})
                  </p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      {/* Preguntas frecuentes */}
      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2
          id="faq-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Preguntas frecuentes sobre {route.code}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.question}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-foreground">
                  {faq.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-muted-foreground">
                {faq.answer}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Mapa de la ruta (único componente cliente, debajo del contenido SEO) */}
      <section aria-labelledby="mapa-ruta-heading" className="space-y-3">
        <h2
          id="mapa-ruta-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Mapa del recorrido de {route.code}
        </h2>
        <RegionMap
          routes={[route]}
          incidents={incidents}
          selectedRouteId={route.id}
          focus="routes"
          showStops
          showRoadStatus
          className="h-[420px]"
        />
      </section>

      <p className="border-t border-border pt-4 text-xs text-muted-foreground">
        Información referencial de demostración. PunoMóvil muestra recorridos,
        paraderos y tarifas de prueba para la región Puno.
      </p>
    </article>
  );
}
