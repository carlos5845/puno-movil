import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bus,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { getCities, getIncidents, getRoutes, isUsingSupabase } from "@/lib/data";

const ROLE_CARDS = [
  {
    href: "/pasajero",
    title: "Pasajero",
    description:
      "Busca rutas urbanas, interurbanas, interprovinciales y lacustres, escanea el código QR de tu unidad, califica el servicio y reporta incidentes u objetos olvidados.",
    badge: "Módulo M2",
    icon: UserRound,
    accent: "bg-secondary text-primary",
  },
  {
    href: "/conductor",
    title: "Conductor",
    description:
      "Reporta bloqueos, paros, fallas mecánicas, congestión o alertas climáticas en segundos para mantener informada a toda la región.",
    badge: "Módulo M4",
    icon: Bus,
    accent: "bg-amber-100 text-amber-800",
  },
  {
    href: "/admin",
    title: "Administrador",
    description:
      "Panel de control para empresas y municipalidades: métricas de desempeño, atención de reportes, incidentes viales y clasificación asistida por IA.",
    badge: "Módulo M5",
    icon: ShieldCheck,
    accent: "bg-teal-100 text-teal-800",
  },
] as const;

async function LandingContent() {
  const [cities, routes, incidents] = await Promise.all([
    getCities(),
    getRoutes(),
    getIncidents(),
  ]);

  const activeIncidentsCount = incidents.filter(
    (item) => item.status !== "resuelto",
  ).length;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary via-[#0c627a] to-[#083344] p-6 text-primary-foreground shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-amber-400 text-amber-950 hover:bg-amber-400">
              <Sparkles className="mr-1 size-3.5" aria-hidden="true" />
              Región Puno · Urbano, Interurbano, Interprovincial y Lacustre
            </Badge>
            <Badge
              variant="outline"
              className="border-white/30 bg-white/10 text-white"
            >
              {isUsingSupabase()
                ? "Conectado a Supabase"
                : "Modo Demo Local (Seed)"}
            </Badge>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            {APP_NAME}: movilidad transparente para toda la región Puno
          </h1>

          <p className="text-base text-cyan-50/90 sm:text-lg">{APP_TAGLINE}</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/pasajero"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-xs transition-colors hover:bg-amber-300"
            >
              Ir a vista Pasajero
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/alertas"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <ShieldAlert className="size-4 text-amber-300" aria-hidden="true" />
              Ver alertas activas ({activeIncidentsCount})
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 text-left sm:max-w-md">
            <div className="rounded-lg bg-white/10 px-3 py-2">
              <p className="text-xl font-bold">{cities.length}</p>
              <p className="text-xs text-cyan-100">Ciudades</p>
            </div>
            <div className="rounded-lg bg-white/10 px-3 py-2">
              <p className="text-xl font-bold">{routes.length}</p>
              <p className="text-xs text-cyan-100">Rutas activas</p>
            </div>
            <div className="rounded-lg bg-white/10 px-3 py-2">
              <p className="text-xl font-bold">{activeIncidentsCount}</p>
              <p className="text-xs text-cyan-100">Alertas viales</p>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos por rol */}
      <section aria-labelledby="roles-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="roles-heading"
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            Elige tu perfil de acceso
          </h2>
          <p className="text-sm text-muted-foreground">
            Cambia de rol en cualquier momento desde el encabezado de la
            aplicación.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.href} href={card.href} className="group block">
                <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-md">
                  <CardHeader className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex size-10 items-center justify-center rounded-lg ${card.accent}`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <Badge variant="secondary">{card.badge}</Badge>
                    </div>
                    <CardTitle className="flex items-center justify-between text-xl">
                      <span>{card.title}</span>
                      <ArrowRight
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {card.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Ciudades de la región */}
      <section aria-labelledby="ciudades-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="ciudades-heading"
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            Rutas por ciudad en la región Puno
          </h2>
          <p className="text-sm text-muted-foreground">
            Explora el directorio público de líneas, paraderos y tarifas
            referenciales.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cities.map((city) => {
            const cityRoutesCount = routes.filter(
              (r) => r.citySlug === city.slug,
            ).length;
            return (
              <Link
                key={city.id}
                href={`/rutas/${city.slug}`}
                className="group block"
              >
                <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-secondary/30">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-primary">
                        <MapPin className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-semibold text-foreground">
                          {city.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {cityRoutesCount}{" "}
                          {cityRoutesCount === 1
                            ? "ruta registrada"
                            : "rutas registradas"}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function LandingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        </div>
      }
    >
      <LandingContent />
    </Suspense>
  );
}
