"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Clock,
  LocateFixed,
  MapPin,
  Repeat,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  computeRoadStatus,
  estimateEtaMinutes,
  type VehiclePosition,
} from "@/features/map";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { Incident, Route, Stop } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  findNearestStop,
  findRoutesBetween,
  type RouteSearchResult,
} from "./lib/search";

type RouteSearchProps = {
  routes: Route[];
  citySlug: string;
  vehicles: VehiclePosition[];
  incidents: Incident[];
  selectedRouteId?: string;
  onSelectResult: (result: RouteSearchResult) => void;
};

type StopOption = Stop & { routeCode: string };

export function RouteSearch({
  routes,
  citySlug,
  vehicles,
  incidents,
  selectedRouteId,
  onSelectResult,
}: RouteSearchProps) {
  const [originQuery, setOriginQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [originStopId, setOriginStopId] = useState("");
  const [destStopId, setDestStopId] = useState("");
  const [locating, setLocating] = useState(false);

  // Paraderos disponibles para la ciudad seleccionada (incluye rutas interurbanas/interprovinciales)
  const stopOptions = useMemo<StopOption[]>(() => {
    const cityRoutes = routes.filter((r) => r.citySlug === citySlug);
    const sourceRoutes = cityRoutes.length > 0 ? routes : routes;
    const seen = new Set<string>();
    const list: StopOption[] = [];

    // Prioriza primero rutas de la ciudad elegida
    const ordered = [
      ...cityRoutes,
      ...sourceRoutes.filter((r) => r.citySlug !== citySlug),
    ];

    for (const route of ordered) {
      for (const stop of route.stops) {
        if (seen.has(stop.id)) continue;
        seen.add(stop.id);
        list.push({ ...stop, routeCode: route.code });
      }
    }
    return list;
  }, [citySlug, routes]);

  const filteredOriginStops = useMemo(() => {
    const q = originQuery.trim().toLowerCase();
    if (!q) return stopOptions;
    return stopOptions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.routeCode.toLowerCase().includes(q),
    );
  }, [originQuery, stopOptions]);

  const filteredDestStops = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    if (!q) return stopOptions;
    return stopOptions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.routeCode.toLowerCase().includes(q),
    );
  }, [destQuery, stopOptions]);

  const results = useMemo(
    () => findRoutesBetween(originStopId, destStopId, routes),
    [destStopId, originStopId, routes],
  );

  function handleUseMyLocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toast.error("Tu navegador no soporta geolocalización.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestStop(
          pos.coords.latitude,
          pos.coords.longitude,
          stopOptions,
        );
        setLocating(false);
        if (!nearest) {
          toast.error("No se encontró un paradero cercano.");
          return;
        }
        setOriginStopId(nearest.id);
        setOriginQuery(nearest.name);
        toast.success(`Origen fijado en: ${nearest.name}`);
      },
      () => {
        setLocating(false);
        toast.error(
          "No pudimos acceder a tu ubicación. Selecciona tu paradero manualmente.",
        );
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  function getNearestEtaForRoute(route: Route, boardStop: Stop): number | null {
    const routeVehicles = vehicles.filter((v) => v.routeId === route.id);
    if (routeVehicles.length === 0) return null;
    let minEta = Infinity;
    for (const v of routeVehicles) {
      const eta = estimateEtaMinutes(v, boardStop, route);
      if (eta < minEta) minEta = eta;
    }
    return Number.isFinite(minEta) ? minEta : null;
  }

  return (
    <div className="space-y-3">
      {/* Selector de Origen */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="origin-search" className="text-xs font-semibold">
            ¿Dónde subes? (Origen)
          </Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="h-8 gap-1 px-2 text-xs text-primary"
          >
            <LocateFixed className="size-3.5" aria-hidden="true" />
            {locating ? "Ubicando..." : "Usar mi ubicación"}
          </Button>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="origin-search"
            value={originQuery}
            onChange={(e) => setOriginQuery(e.target.value)}
            placeholder="Filtrar paradero de origen (ej. Terminal Terrestre)"
            className="h-11 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Seleccionar paradero de origen"
          value={originStopId}
          onChange={(e) => setOriginStopId(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Selecciona un paradero de origen...</option>
          {filteredOriginStops.map((stop) => (
            <option key={stop.id} value={stop.id}>
              {stop.name} ({stop.routeCode})
            </option>
          ))}
        </select>
      </div>

      {/* Selector de Destino */}
      <div className="space-y-1.5">
        <Label htmlFor="dest-search" className="text-xs font-semibold">
          ¿A dónde vas? (Destino)
        </Label>
        <div className="relative">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="dest-search"
            value={destQuery}
            onChange={(e) => setDestQuery(e.target.value)}
            placeholder="Filtrar paradero de destino (ej. UNA Puno)"
            className="h-11 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Seleccionar paradero de destino"
          value={destStopId}
          onChange={(e) => setDestStopId(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Selecciona un paradero de destino...</option>
          {filteredDestStops.map((stop) => (
            <option key={stop.id} value={stop.id}>
              {stop.name} ({stop.routeCode})
            </option>
          ))}
        </select>
      </div>

      {/* Resultados */}
      {originStopId && destStopId ? (
        <div className="space-y-2 pt-1">
          {results.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              No encontramos una ruta directa ni con 1 transbordo entre esos
              paraderos. Prueba seleccionando un paradero cercano.
            </div>
          ) : (
            results.map((result) => {
              const primaryLeg = result.legs[0];
              if (!primaryLeg) return null;
              const isSelected = selectedRouteId === primaryLeg.route.id;
              const roadStatus = computeRoadStatus(primaryLeg.route, incidents);
              const eta = getNearestEtaForRoute(
                primaryLeg.route,
                primaryLeg.boardStop,
              );

              return (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => onSelectResult(result)}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                >
                  <Card
                    className={cn(
                      "transition-colors hover:border-primary/60",
                      isSelected && "border-primary bg-secondary/30",
                    )}
                  >
                    <CardContent className="space-y-2 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="size-3 rounded-full"
                            style={{ backgroundColor: primaryLeg.route.color }}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-bold text-foreground">
                            {result.kind === "directa"
                              ? primaryLeg.route.code
                              : `${result.legs[0]?.route.code} → ${result.legs[1]?.route.code}`}
                          </span>
                          <Badge variant="outline" className="text-[11px]">
                            {TRANSPORT_TYPE_LABELS[primaryLeg.route.type]}
                          </Badge>
                          {result.kind === "transbordo" ? (
                            <Badge variant="secondary" className="gap-1 text-[11px]">
                              <Repeat className="size-3" aria-hidden="true" />1
                              transbordo
                            </Badge>
                          ) : null}
                        </div>

                        <span className="text-sm font-bold text-primary">
                          S/ {result.totalFare.toFixed(2)}
                        </span>
                      </div>

                      {result.legs.map((leg, idx) => (
                        <div
                          key={`${leg.route.id}-${idx}`}
                          className="space-y-0.5 text-xs text-muted-foreground"
                        >
                          <p className="flex items-center gap-1.5">
                            <span className="font-medium text-foreground">
                              Sube en:
                            </span>
                            <span>{leg.boardStop.name}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <ArrowRight
                              className="size-3 text-primary"
                              aria-hidden="true"
                            />
                            <span className="font-medium text-foreground">
                              Baja en:
                            </span>
                            <span>
                              {leg.alightStop.name} ({leg.stopsCount} paraderos)
                            </span>
                          </p>
                        </div>
                      ))}

                      {result.kind === "transbordo" &&
                      result.transferWalkMeters !== undefined ? (
                        <p className="text-[11px] text-amber-800">
                          Caminata de transbordo aproximada:{" "}
                          {result.transferWalkMeters} m
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                          <Clock
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                          {eta !== null
                            ? eta === 0
                              ? "Llegando ahora"
                              : `Próxima unidad: ${eta} min`
                            : `Frecuencia: cada ${primaryLeg.route.frequencyMin} min`}
                        </span>
                        <StatusBadge status={roadStatus} />
                      </div>
                    </CardContent>
                  </Card>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
