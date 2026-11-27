"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ChevronUp,
  MapPin,
  QrCode,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RegionMap,
  RoadStatusLegend,
  useSimulatedVehicles,
  type MapFocus,
} from "@/features/map";
import { useLiveIncidents } from "@/features/realtime";
import { INCIDENT_TYPE_LABELS } from "@/lib/constants";
import { useAppStore } from "@/lib/store";
import type {
  City,
  Company,
  Driver,
  Incident,
  Rating,
  Route,
  Vehicle,
} from "@/lib/types";
import type { RouteSearchResult } from "./lib/search";
import { RouteSearch } from "./RouteSearch";
import { ScanUnitDialog } from "./ScanUnitDialog";

export type PassengerViewProps = {
  cities: City[];
  routes: Route[];
  vehicles: Vehicle[];
  drivers: Driver[];
  companies: Company[];
  ratings: Rating[];
  initialIncidents: Incident[];
};

export function PassengerView({
  cities,
  routes,
  vehicles,
  drivers,
  companies,
  ratings: initialRatings,
  initialIncidents,
}: PassengerViewProps) {
  const searchParams = useSearchParams();
  const unitParam = searchParams.get("unidad");

  const selectedCitySlug = useAppStore((s) => s.selectedCitySlug);
  const setSelectedCitySlug = useAppStore((s) => s.setSelectedCitySlug);

  const [selectedRouteId, setSelectedRouteId] = useState<string | undefined>(
    undefined,
  );
  const [highlightStopIds, setHighlightStopIds] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState<boolean>(() =>
    Boolean(unitParam && unitParam.trim().length > 0),
  );
  const [scanInitialCode, setScanInitialCode] = useState<string | null>(() =>
    unitParam && unitParam.trim().length > 0
      ? unitParam.trim().toUpperCase()
      : null,
  );
  const [ratings, setRatings] = useState<Rating[]>(initialRatings);
  const [dismissedBannerIds, setDismissedBannerIds] = useState<string[]>([]);

  const { incidents: liveIncidents } = useLiveIncidents(initialIncidents);
  const initialIncidentIdSet = useMemo(
    () => new Set(initialIncidents.map((i) => i.id)),
    [initialIncidents],
  );
  const toastedIncidentIdsRef = useRef<Set<string>>(
    new Set(initialIncidents.map((i) => i.id)),
  );

  // Banner derivado de nuevos incidentes de gravedad alta o crítica en vivo
  const bannerIncident = useMemo(() => {
    return (
      liveIncidents.find(
        (incident) =>
          !initialIncidentIdSet.has(incident.id) &&
          !dismissedBannerIds.includes(incident.id) &&
          incident.status !== "resuelto" &&
          (incident.severity === "alta" || incident.severity === "critica"),
      ) ?? null
    );
  }, [dismissedBannerIds, initialIncidentIdSet, liveIncidents]);

  // Notificación toast cuando llega un incidente nuevo de gravedad alta o crítica
  useEffect(() => {
    for (const incident of liveIncidents) {
      if (toastedIncidentIdsRef.current.has(incident.id)) continue;
      toastedIncidentIdsRef.current.add(incident.id);

      if (
        incident.status !== "resuelto" &&
        (incident.severity === "alta" || incident.severity === "critica")
      ) {
        toast.warning(
          `${INCIDENT_TYPE_LABELS[incident.type]}: ${incident.description}`,
          { duration: 6000 },
        );
      }
    }
  }, [liveIncidents]);

  const positions = useSimulatedVehicles(routes, vehicles, {
    timeScale: 8,
    incidents: liveIncidents,
  });

  const activeCity = useMemo(
    () => cities.find((c) => c.slug === selectedCitySlug) ?? cities[0],
    [cities, selectedCitySlug],
  );

  const mapFocus = useMemo<MapFocus>(() => {
    if (selectedRouteId) return "routes";
    if (activeCity) {
      return { lng: activeCity.lng, lat: activeCity.lat, zoom: 12.5 };
    }
    return "routes";
  }, [activeCity, selectedRouteId]);

  const activeIncidents = useMemo(
    () => liveIncidents.filter((i) => i.status !== "resuelto"),
    [liveIncidents],
  );

  function handleSelectSearchResult(result: RouteSearchResult) {
    const primaryLeg = result.legs[0];
    if (!primaryLeg) return;
    setSelectedRouteId(primaryLeg.route.id);
    const stopIds = result.legs.flatMap((leg) => [
      leg.boardStop.id,
      leg.alightStop.id,
    ]);
    setHighlightStopIds(stopIds);
    setSheetOpen(false);
    toast.info(`Mostrando ${primaryLeg.route.code} en el mapa`);
  }

  function handleVehicleClick(vehicleId: string) {
    const found = vehicles.find((v) => v.id === vehicleId);
    if (!found) return;
    setScanInitialCode(found.code);
    setScanOpen(true);
  }

  return (
    <div className="relative -mx-4 -my-6 flex h-[calc(100vh-65px)] flex-col sm:-mx-6">
      {/* Banner animado de alerta crítica / alta */}
      <AnimatePresence>
        {bannerIncident ? (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            role="alert"
            className="absolute left-3 right-3 top-3 z-30 flex items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-600 px-4 py-3 text-white shadow-lg sm:left-6 sm:right-6"
          >
            <div className="flex items-start gap-2.5 text-sm">
              <AlertTriangle
                className="mt-0.5 size-5 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">
                  Alerta vial · {INCIDENT_TYPE_LABELS[bannerIncident.type]}
                </p>
                <p className="text-xs text-red-50">
                  {bannerIncident.description}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Cerrar alerta"
              onClick={() =>
                setDismissedBannerIds((prev) => [...prev, bannerIncident.id])
              }
              className="rounded-md p-1 text-white/90 hover:bg-white/15"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Barra superior compacta de ciudad + leyenda */}
      <div className="pointer-events-none absolute left-3 right-14 top-3 z-20 flex flex-wrap items-center gap-2 sm:left-6">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/95 px-2.5 py-1.5 shadow-sm backdrop-blur">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          <select
            aria-label="Seleccionar ciudad"
            value={selectedCitySlug}
            onChange={(e) => {
              setSelectedCitySlug(e.target.value);
              setSelectedRouteId(undefined);
              setHighlightStopIds([]);
            }}
            className="bg-transparent text-xs font-semibold text-foreground focus:outline-none sm:text-sm"
          >
            {cities.map((city) => (
              <option key={city.id} value={city.slug}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        {selectedRouteId ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setSelectedRouteId(undefined);
              setHighlightStopIds([]);
            }}
            className="pointer-events-auto h-9 shadow-sm"
          >
            Mostrar todas las rutas
          </Button>
        ) : null}
      </div>

      {/* Mapa a pantalla completa */}
      <RegionMap
        routes={routes}
        vehicles={positions}
        incidents={liveIncidents}
        selectedRouteId={selectedRouteId}
        highlightStopIds={highlightStopIds}
        focus={mapFocus}
        showStops
        showRoadStatus
        onVehicleClick={handleVehicleClick}
        className="h-full w-full flex-1 rounded-none border-0"
      />

      {/* Botón flotante grande: Escanear unidad */}
      <div className="pointer-events-none absolute bottom-20 right-4 z-20 sm:bottom-24 sm:right-6">
        <Button
          type="button"
          onClick={() => {
            setScanInitialCode(null);
            setScanOpen(true);
          }}
          className="pointer-events-auto h-14 gap-2 rounded-full bg-amber-400 px-5 text-sm font-bold text-amber-950 shadow-lg hover:bg-amber-300"
        >
          <QrCode className="size-5" aria-hidden="true" />
          <span>Escanear unidad</span>
        </Button>
      </div>

      {/* Barra inferior deslizable (Bottom Sheet) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <div className="z-20 border-t border-border bg-card/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSheetOpen(true)}
              className="min-h-12 flex-1 justify-between px-4 text-left"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <Search className="size-4 text-primary" aria-hidden="true" />
                ¿A dónde vas? Buscar rutas y alertas
              </span>
              <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
            </Button>

            <Badge
              variant="outline"
              className="hidden h-12 items-center gap-1.5 border-amber-200 bg-amber-50 px-3 text-amber-900 sm:inline-flex"
            >
              <ShieldAlert className="size-4 text-amber-600" aria-hidden="true" />
              {activeIncidents.length} alertas
            </Badge>
          </div>
        </div>

        <SheetContent
          side="bottom"
          className="max-h-[85vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4 sm:px-6"
        >
          <SheetHeader className="text-left">
            <SheetTitle>Explorar rutas y alertas en {activeCity?.name}</SheetTitle>
            <SheetDescription>
              Busca cómo llegar, revisa el semáforo de vías y consulta alertas
              activas.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 space-y-4">
            <RoadStatusLegend routes={routes} incidents={liveIncidents} />

            <Tabs defaultValue="rutas">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="rutas" className="min-h-11 gap-1.5">
                  <Search className="size-4" aria-hidden="true" />
                  Buscar ruta
                </TabsTrigger>
                <TabsTrigger value="alertas" className="min-h-11 gap-1.5">
                  <ShieldAlert className="size-4" aria-hidden="true" />
                  Alertas ({activeIncidents.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="rutas" className="pt-3">
                <RouteSearch
                  routes={routes}
                  citySlug={selectedCitySlug}
                  vehicles={positions}
                  incidents={liveIncidents}
                  selectedRouteId={selectedRouteId}
                  onSelectResult={handleSelectSearchResult}
                />
              </TabsContent>

              <TabsContent value="alertas" className="space-y-2.5 pt-3">
                {activeIncidents.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                    No hay alertas viales activas en este momento.
                  </p>
                ) : (
                  activeIncidents.map((incident) => (
                    <div
                      key={incident.id}
                      className="space-y-1 rounded-xl border border-border bg-muted/30 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-foreground">
                          {INCIDENT_TYPE_LABELS[incident.type]}
                        </span>
                        <SeverityBadge severity={incident.severity} />
                      </div>
                      <p className="text-muted-foreground">
                        {incident.description}
                      </p>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </SheetContent>
      </Sheet>

      {/* Modal de escaneo y ficha de unidad */}
      <ScanUnitDialog
        open={scanOpen}
        onOpenChange={setScanOpen}
        initialCode={scanInitialCode}
        routes={routes}
        drivers={drivers}
        companies={companies}
        ratings={ratings}
        onRatingCreated={(created) => setRatings((prev) => [created, ...prev])}
      />
    </div>
  );
}
