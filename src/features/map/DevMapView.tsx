"use client";

import { useMemo, useState } from "react";
import { Flame, MapPin, Navigation, ShieldAlert, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { Incident, Route, Vehicle } from "@/lib/types";
import { computeRoadStatus, estimateEtaMinutes } from "./geo";
import { RegionMap } from "./RegionMap";
import { RoadStatusLegend } from "./RoadStatusLegend";
import { useSimulatedVehicles } from "./useSimulatedVehicles";

type DevMapViewProps = {
  routes: Route[];
  vehicles: Vehicle[];
  incidents: Incident[];
};

export function DevMapView({ routes, vehicles, incidents }: DevMapViewProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | undefined>(
    undefined,
  );
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showRoadStatus, setShowRoadStatus] = useState(true);
  const [showStops, setShowStops] = useState(true);
  const [stress30, setStress30] = useState(false);
  const [lastClickInfo, setLastClickInfo] = useState<string | null>(null);

  // Permite probar rendimiento fluido con 30 vehículos simulados
  const activeVehicles = useMemo<Vehicle[]>(() => {
    if (!stress30) return vehicles;
    const expanded: Vehicle[] = [...vehicles];
    let counter = 1;
    while (expanded.length < 30 && routes.length > 0) {
      const base = vehicles[(counter - 1) % vehicles.length];
      if (!base) break;
      expanded.push({
        ...base,
        id: `${base.id}-sim-${counter}`,
        code: `${base.code}-S${counter}`,
      });
      counter += 1;
    }
    return expanded;
  }, [routes.length, stress30, vehicles]);

  const positions = useSimulatedVehicles(routes, activeVehicles, {
    timeScale: 8,
    incidents,
  });

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId),
    [routes, selectedRouteId],
  );

  const etaPreview = useMemo(() => {
    if (!selectedRoute || selectedRoute.stops.length === 0) return null;
    const vehiclePos = positions.find((p) => p.routeId === selectedRoute.id);
    if (!vehiclePos) return null;
    const targetStop = selectedRoute.stops[selectedRoute.stops.length - 1];
    if (!targetStop) return null;
    return {
      code: vehiclePos.code ?? vehiclePos.vehicleId,
      stopName: targetStop.name,
      minutes: estimateEtaMinutes(vehiclePos, targetStop, selectedRoute),
    };
  }, [positions, selectedRoute]);

  const activeIncidentsCount = incidents.filter(
    (i) => i.status !== "resuelto",
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Prueba M1 · Mapa y monitoreo regional
          </h1>
          <p className="text-sm text-muted-foreground">
            {routes.length} rutas · {positions.length} vehículos simulados en
            movimiento · {activeIncidentsCount} incidentes activos
          </p>
        </div>

        <RoadStatusLegend routes={routes} incidents={incidents} />
      </div>

      {/* Controles de prueba */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-2 p-3">
          <Button
            type="button"
            size="sm"
            variant={showHeatmap ? "default" : "outline"}
            onClick={() => setShowHeatmap((v) => !v)}
          >
            <Flame className="mr-1.5 size-4" aria-hidden="true" />
            Mapa de calor: {showHeatmap ? "Activo" : "Inactivo"}
          </Button>

          <Button
            type="button"
            size="sm"
            variant={showRoadStatus ? "default" : "outline"}
            onClick={() => setShowRoadStatus((v) => !v)}
          >
            <ShieldAlert className="mr-1.5 size-4" aria-hidden="true" />
            Semáforo vial: {showRoadStatus ? "Activo" : "Original"}
          </Button>

          <Button
            type="button"
            size="sm"
            variant={showStops ? "default" : "outline"}
            onClick={() => setShowStops((v) => !v)}
          >
            <MapPin className="mr-1.5 size-4" aria-hidden="true" />
            Paraderos: {showStops ? "Visibles" : "Ocultos"}
          </Button>

          <Button
            type="button"
            size="sm"
            variant={stress30 ? "default" : "outline"}
            onClick={() => setStress30((v) => !v)}
          >
            <Truck className="mr-1.5 size-4" aria-hidden="true" />
            Flota: {stress30 ? "30 unidades (stress)" : `${vehicles.length} unidades`}
          </Button>

          {selectedRouteId ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSelectedRouteId(undefined)}
            >
              Ver todas las rutas
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {/* Mapa principal */}
      <RegionMap
        routes={routes}
        vehicles={positions}
        incidents={incidents}
        selectedRouteId={selectedRouteId}
        focus="routes"
        showStops={showStops}
        showHeatmap={showHeatmap}
        showRoadStatus={showRoadStatus}
        onVehicleClick={(id) =>
          setLastClickInfo(`Vehículo seleccionado: ${id}`)
        }
        onStopClick={(id) => setLastClickInfo(`Paradero seleccionado: ${id}`)}
        onMapClick={({ lng, lat }) =>
          setLastClickInfo(
            `Clic en mapa: lat ${lat.toFixed(4)}, lng ${lng.toFixed(4)}`,
          )
        }
        className="h-[520px]"
      />

      {lastClickInfo || etaPreview ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <span>{lastClickInfo ?? "Haz clic en un vehículo, paradero o incidente."}</span>
          {etaPreview ? (
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Navigation className="size-3.5 text-primary" aria-hidden="true" />
              ETA estimado ({etaPreview.code} → {etaPreview.stopName}):{" "}
              <strong>{etaPreview.minutes} min</strong>
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Selector rápido de rutas */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Rutas regionales (clic para enfocar)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {routes.map((route) => {
            const status = computeRoadStatus(route, incidents);
            const selected = selectedRouteId === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() =>
                  setSelectedRouteId(selected ? undefined : route.id)
                }
                className={`flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  selected
                    ? "border-primary bg-secondary/50"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: route.color }}
                      aria-hidden="true"
                    />
                    {route.code}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {TRANSPORT_TYPE_LABELS[route.type]}
                  </Badge>
                </div>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {route.name}
                </p>
                <span className="text-[11px] font-medium text-muted-foreground">
                  Vía: <strong className="text-foreground">{status}</strong> · S/{" "}
                  {route.fare.toFixed(2)}
                </span>
              </button>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
