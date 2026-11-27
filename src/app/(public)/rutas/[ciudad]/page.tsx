import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeRoadStatus, RegionMap } from "@/features/map";
import { Breadcrumbs, buildCityMetadata } from "@/features/seo";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import { getCities, getCityBySlug, getIncidents, getRoutes } from "@/lib/data";
import type { TransportType } from "@/lib/types";

type CiudadPageProps = {
  params: Promise<{ ciudad: string }>;
};

const TYPE_ORDER: TransportType[] = [
  "urbano",
  "interurbano",
  "interprovincial",
  "lacustre",
];

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.map((city) => ({ ciudad: city.slug }));
}

export async function generateMetadata({
  params,
}: CiudadPageProps): Promise<Metadata> {
  const { ciudad } = await params;
  return getCachedCityMetadata(ciudad);
}

async function getCachedCityMetadata(ciudad: string): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 60 });
  const city = await getCityBySlug(ciudad);
  if (!city) return {};
  const routes = await getRoutes(city.slug);
  return buildCityMetadata(city, routes.length);
}

async function getCityPageData(ciudad: string) {
  "use cache";
  cacheLife({ revalidate: 60 });

  const [city, allCities, cityRoutes, allRoutes, incidents] = await Promise.all(
    [
      getCityBySlug(ciudad),
      getCities(),
      getRoutes(ciudad),
      getRoutes(),
      getIncidents(),
    ],
  );

  if (!city) return null;

  // Incluye también rutas regionales cuyos paraderos pasan por esta ciudad (ej. Ilave)
  const relatedRoutes =
    cityRoutes.length > 0
      ? cityRoutes
      : allRoutes.filter((r) =>
          r.stops.some((s) =>
            s.name.toLowerCase().includes(city.name.toLowerCase()),
          ),
        );

  return {
    city,
    otherCities: allCities.filter((c) => c.slug !== city.slug),
    routes: relatedRoutes,
    incidents,
  };
}

export default async function CiudadRoutesPage({ params }: CiudadPageProps) {
  const { ciudad } = await params;
  const data = await getCityPageData(ciudad);

  if (!data) {
    notFound();
  }

  const { city, otherCities, routes, incidents } = data;

  const groupedRoutes = TYPE_ORDER.map((type) => ({
    type,
    items: routes.filter((r) => r.type === type),
  })).filter((group) => group.items.length > 0);

  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/" },
          { label: "Rutas", href: "/" },
          { label: city.name },
        ]}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Transporte público en {city.name}
          </h1>
          <Link
            href="/pasajero"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Ver combis en vivo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Encuentra las principales rutas de transporte público en {city.name},
          región Puno. Consulta recorridos, paraderos principales, tarifas
          referenciales, frecuencia de paso y el estado actual de las vías antes
          de salir.
        </p>
      </header>

      {/* Rutas agrupadas por tipo */}
      <section aria-labelledby="rutas-ciudad-heading" className="space-y-6">
        <h2 id="rutas-ciudad-heading" className="sr-only">
          Listado de rutas en {city.name}
        </h2>

        {groupedRoutes.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              Aún no hay rutas registradas directamente para {city.name}.
            </CardContent>
          </Card>
        ) : (
          groupedRoutes.map((group) => (
            <div key={group.type} className="space-y-3">
              <h3 className="text-lg font-bold text-foreground">
                Transporte {TRANSPORT_TYPE_LABELS[group.type]}
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                {group.items.map((route) => {
                  const roadStatus = computeRoadStatus(route, incidents);
                  return (
                    <Link
                      key={route.id}
                      href={`/rutas/${route.citySlug}/${route.slug}`}
                      className="group block"
                    >
                      <Card className="h-full transition-colors group-hover:border-primary/60 group-hover:bg-secondary/20">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-base font-bold text-foreground">
                              <span
                                className="size-3 rounded-full"
                                style={{ backgroundColor: route.color }}
                                aria-hidden="true"
                              />
                              {route.code}
                            </span>
                            <StatusBadge status={roadStatus} />
                          </div>
                          <CardTitle className="text-sm font-semibold leading-snug text-foreground">
                            {route.name}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden="true" />
                            Cada {route.frequencyMin} min · {route.schedule}
                          </span>
                          <Badge variant="secondary" className="font-bold">
                            S/ {route.fare.toFixed(2)}
                          </Badge>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* Mapa de rutas de la ciudad (debajo del contenido SEO) */}
      {routes.length > 0 ? (
        <section aria-labelledby="mapa-ciudad-heading" className="space-y-3">
          <h2
            id="mapa-ciudad-heading"
            className="text-xl font-bold tracking-tight text-foreground"
          >
            Mapa de rutas en {city.name}
          </h2>
          <RegionMap
            routes={routes}
            incidents={incidents}
            focus="routes"
            showStops
            showRoadStatus
            className="h-[420px]"
          />
        </section>
      ) : null}

      {/* Otras ciudades */}
      <section aria-labelledby="otras-ciudades-heading" className="space-y-3">
        <h2
          id="otras-ciudades-heading"
          className="text-lg font-bold text-foreground"
        >
          Explora otras ciudades de la región Puno
        </h2>
        <nav
          aria-label="Otras ciudades"
          className="flex flex-wrap gap-2"
        >
          {otherCities.map((other) => (
            <Link
              key={other.id}
              href={`/rutas/${other.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-secondary/30"
            >
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              {other.name}
            </Link>
          ))}
        </nav>
      </section>

      <p className="border-t border-border pt-4 text-xs text-muted-foreground">
        Información referencial de demostración. Los horarios, recorridos y
        tarifas mostrados en PunoMóvil corresponden a datos de prueba regional.
      </p>
    </article>
  );
}
