import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, Bus, Phone, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { StarRating } from "@/components/shared/StarRating";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Breadcrumbs,
  buildCompanyMetadata,
  CompanyJsonLd,
} from "@/features/seo";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import {
  getCompanies,
  getCompanyBySlug,
  getCompanyStats,
  getRoutes,
} from "@/lib/data";

type EmpresaPageProps = {
  params: Promise<{ slug: string }>;
};

function computeScore(averageStars: number, reportsCount: number): number {
  const raw = Math.round(averageStars * 20 - reportsCount * 3);
  return Math.max(0, Math.min(100, raw));
}

export async function generateStaticParams() {
  const companies = await getCompanies();
  return companies.map((company) => ({ slug: company.slug }));
}

export async function generateMetadata({
  params,
}: EmpresaPageProps): Promise<Metadata> {
  const { slug } = await params;
  return getCachedCompanyMetadata(slug);
}

async function getCachedCompanyMetadata(slug: string): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 60 });
  const [company, stats] = await Promise.all([
    getCompanyBySlug(slug),
    getCompanyStats(),
  ]);
  if (!company) return {};
  const companyStat = stats.find((s) => s.companyId === company.id);
  return buildCompanyMetadata(
    company,
    companyStat?.averageStars ?? 0,
    companyStat?.routesCount ?? 0,
  );
}

async function getCompanyPageData(slug: string) {
  "use cache";
  cacheLife({ revalidate: 60 });

  const [company, allStats, allRoutes] = await Promise.all([
    getCompanyBySlug(slug),
    getCompanyStats(),
    getRoutes(),
  ]);

  if (!company) return null;

  const ranked = allStats
    .map((stat) => ({
      ...stat,
      score: computeScore(stat.averageStars, stat.reportsCount),
    }))
    .sort((a, b) => b.score - a.score || b.averageStars - a.averageStars);

  const rankIndex = ranked.findIndex((s) => s.companyId === company.id);
  const currentStat = ranked[rankIndex] ?? {
    companyId: company.id,
    companyName: company.name,
    citySlug: company.citySlug,
    routesCount: 0,
    vehiclesCount: 0,
    averageStars: 0,
    ratingsCount: 0,
    reportsCount: 0,
    openReportsCount: 0,
    score: 0,
  };

  const companyRoutes = allRoutes.filter((r) => r.companyId === company.id);

  return {
    company,
    stat: currentStat,
    rankPosition: rankIndex >= 0 ? rankIndex + 1 : ranked.length,
    totalCompanies: ranked.length,
    routes: companyRoutes,
  };
}

export default async function EmpresaDetailPage({ params }: EmpresaPageProps) {
  const { slug } = await params;
  const data = await getCompanyPageData(slug);

  if (!data) {
    notFound();
  }

  const { company, stat, rankPosition, totalCompanies, routes } = data;

  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <CompanyJsonLd
        company={company}
        averageStars={stat.averageStars}
        ratingsCount={stat.ratingsCount}
      />

      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/" },
          { label: "Empresas", href: "/" },
          { label: company.name },
        ]}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            Puesto #{rankPosition} de {totalCompanies} en ranking regional
          </Badge>
          {company.phone ? (
            <Badge variant="outline" className="gap-1">
              <Phone className="size-3" aria-hidden="true" />
              {company.phone}
            </Badge>
          ) : null}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {company.name}: rutas y calificación
        </h1>

        <p className="text-sm text-muted-foreground">
          Calificaciones hechas por pasajeros en PunoMóvil.
        </p>
      </header>

      {/* Indicadores y barra de puntaje 0 a 100 */}
      <section
        aria-label="Resumen de desempeño de la empresa"
        className="grid gap-4 md:grid-cols-3"
      >
        <Card>
          <CardContent className="space-y-2 p-4">
            <p className="text-xs text-muted-foreground">
              Calificación promedio
            </p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-foreground">
                {stat.averageStars > 0 ? stat.averageStars.toFixed(1) : "—"}
              </span>
              <StarRating value={stat.averageStars} readOnly size="sm" />
            </div>
            <p className="text-xs text-muted-foreground">
              {stat.ratingsCount} calificaciones registradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldAlert className="size-3.5 text-amber-600" aria-hidden="true" />
              Reportes ciudadanos
            </p>
            <p className="text-2xl font-bold text-foreground">
              {stat.reportsCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {stat.openReportsCount} pendientes o en atención
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Award className="size-3.5 text-primary" aria-hidden="true" />
                Puntaje PunoMóvil
              </span>
              <span className="font-bold text-foreground">
                {stat.score} / 100
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={stat.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Puntaje de reputación de la empresa"
              className="h-3 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${stat.score}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Fórmula: calificación × 20 − reportes × 3
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Rutas que opera */}
      <section aria-labelledby="rutas-empresa-heading" className="space-y-3">
        <h2
          id="rutas-empresa-heading"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          Rutas que opera ({routes.length})
        </h2>

        <div className="grid gap-3 md:grid-cols-2">
          {routes.map((route) => (
            <Link
              key={route.id}
              href={`/rutas/${route.citySlug}/${route.slug}`}
              className="group block"
            >
              <Card className="h-full transition-colors group-hover:border-primary/60 group-hover:bg-secondary/20">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-bold text-foreground">
                      <Bus className="size-4 text-primary" aria-hidden="true" />
                      {route.code}
                    </span>
                    <Badge variant="outline">
                      {TRANSPORT_TYPE_LABELS[route.type]}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm font-semibold">
                    {route.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{route.stops.length} paraderos · {route.schedule}</span>
                  <strong className="text-foreground">
                    S/ {route.fare.toFixed(2)}
                  </strong>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <p className="border-t border-border pt-4 text-xs text-muted-foreground">
        Información referencial de demostración. Las empresas y métricas
        mostradas en PunoMóvil son ficticias con fines demostrativos.
      </p>
    </article>
  );
}
