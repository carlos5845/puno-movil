"use client";

import Link from "next/link";
import { Bus, Clock, PhoneCall, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RegionMap, useSimulatedVehicles } from "@/features/map";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { Company, Driver, Incident, Route, Vehicle } from "@/lib/types";

type SafeTripViewProps = {
  vehicle: Vehicle;
  route: Route;
  driver: Driver | null;
  company: Company | null;
  incidents: Incident[];
  startedAt: string;
};

export function SafeTripView({
  vehicle,
  route,
  driver,
  company,
  incidents,
  startedAt,
}: SafeTripViewProps) {
  const positions = useSimulatedVehicles([route], [vehicle], {
    timeScale: 8,
    incidents,
  });

  const formattedStart = new Date(startedAt).toLocaleString("es-PE", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
      {/* Encabezado genérico sin datos personales del pasajero */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-emerald-950 sm:text-xl">
              Un familiar comparte su viaje contigo
            </h1>
            <p className="flex items-center gap-1.5 text-xs text-emerald-900">
              <Clock className="size-3.5" aria-hidden="true" />
              Inicio compartido: {formattedStart}
            </p>
          </div>
        </div>

        <a
          href="tel:105"
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-bold text-white shadow-xs transition-colors hover:bg-red-700"
        >
          <PhoneCall className="size-4" aria-hidden="true" />
          Llamar al 105 (PNP)
        </a>
      </div>

      {/* Ficha de la unidad */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
            <span className="inline-flex items-center gap-2">
              <Bus className="size-4 text-primary" aria-hidden="true" />
              Unidad {vehicle.code} · Placa {vehicle.plate}
            </span>
            <Badge variant="outline">
              {TRANSPORT_TYPE_LABELS[route.type]}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Ruta</p>
            <p className="font-semibold text-foreground">{route.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Conductor</p>
            <p className="font-semibold text-foreground">
              {driver?.name ?? "Conductor asignado"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Empresa</p>
            <p className="font-semibold text-foreground">
              {company?.name ?? "Empresa regional"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Mapa en vivo con la unidad */}
      <RegionMap
        routes={[route]}
        vehicles={positions}
        incidents={incidents}
        selectedRouteId={route.id}
        focus="routes"
        showStops
        showRoadStatus
        className="h-[420px]"
      />

      <div className="flex justify-center pt-1">
        <Link
          href="/pasajero"
          className="text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          Abrir PunoMóvil (vista Pasajero)
        </Link>
      </div>
    </div>
  );
}
