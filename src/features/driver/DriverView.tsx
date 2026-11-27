"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Backpack,
  Bus,
  CarFront,
  CheckCircle2,
  Construction,
  Moon,
  Phone,
  QrCode,
  Search,
  Siren,
  Sun,
  TrafficCone,
  Wrench,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StarRating } from "@/components/shared/StarRating";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RegionMap, useSimulatedVehicles } from "@/features/map";
import { publishIncidentEvent } from "@/features/realtime";
import { INCIDENT_TYPE_LABELS } from "@/lib/constants";
import { createIncident, updateLostItemStatus } from "@/lib/data/actions";
import { useAppStore } from "@/lib/store";
import type {
  Driver,
  Incident,
  IncidentType,
  LostItem,
  LostItemStatus,
  Rating,
  Route,
  Severity,
  Vehicle,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { IncidentReportForm } from "./IncidentReportForm";

export type DriverViewProps = {
  routes: Route[];
  vehicles: Vehicle[];
  drivers: Driver[];
  ratings: Rating[];
  initialIncidents: Incident[];
  initialLostItems: LostItem[];
};

const QUICK_INCIDENTS: {
  type: IncidentType;
  label: string;
  severity: Severity;
  description: string;
  icon: typeof Construction;
  btnClass: string;
}[] = [
  {
    type: "bloqueo",
    label: "Bloqueo",
    severity: "alta",
    description: "Bloqueo vial reportado por conductor en la ruta.",
    icon: Construction,
    btnClass: "border-red-300 bg-red-50 text-red-950 hover:bg-red-100",
  },
  {
    type: "accidente",
    label: "Accidente",
    severity: "critica",
    description: "Accidente de tránsito reportado en la vía.",
    icon: CarFront,
    btnClass: "border-orange-300 bg-orange-50 text-orange-950 hover:bg-orange-100",
  },
  {
    type: "falla_mecanica",
    label: "Falla mecánica",
    severity: "media",
    description: "Falla mecánica en unidad; posible retraso en la frecuencia.",
    icon: Wrench,
    btnClass: "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100",
  },
  {
    type: "congestion",
    label: "Congestión",
    severity: "media",
    description: "Congestión vehicular fuerte reportada en este tramo.",
    icon: TrafficCone,
    btnClass: "border-cyan-300 bg-cyan-50 text-cyan-950 hover:bg-cyan-100",
  },
];

const NEXT_LOST_STATUS: Record<
  LostItemStatus,
  { next: LostItemStatus; label: string } | null
> = {
  pendiente: { next: "encontrado", label: "Marcar encontrado" },
  encontrado: { next: "en_coordinacion", label: "En coordinación" },
  en_coordinacion: { next: "devuelto", label: "Marcar devuelto" },
  devuelto: null,
};

export function DriverView({
  routes,
  vehicles,
  drivers,
  ratings,
  initialIncidents,
  initialLostItems,
}: DriverViewProps) {
  const driverVehicleId = useAppStore((s) => s.driverVehicleId);
  const setDriverVehicleId = useAppStore((s) => s.setDriverVehicleId);

  const [vehicleQuery, setVehicleQuery] = useState("");
  const [drivingMode, setDrivingMode] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [sendingQuick, setSendingQuick] = useState<IncidentType | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [lostItems, setLostItems] = useState<LostItem[]>(initialLostItems);
  const [updatingLostId, setUpdatingLostId] = useState<string | null>(null);

  const routeById = useMemo(
    () => new Map(routes.map((r) => [r.id, r])),
    [routes],
  );
  const driverById = useMemo(
    () => new Map(drivers.map((d) => [d.id, d])),
    [drivers],
  );

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === driverVehicleId) ?? null,
    [driverVehicleId, vehicles],
  );

  const selectedRoute = selectedVehicle
    ? (routeById.get(selectedVehicle.routeId) ?? null)
    : null;
  const selectedDriver = selectedVehicle
    ? (driverById.get(selectedVehicle.driverId) ?? null)
    : null;

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter((v) => {
      const r = routeById.get(v.routeId);
      return (
        v.code.toLowerCase().includes(q) ||
        v.plate.toLowerCase().includes(q) ||
        (r?.name.toLowerCase().includes(q) ?? false) ||
        (r?.code.toLowerCase().includes(q) ?? false)
      );
    });
  }, [routeById, vehicleQuery, vehicles]);

  const driverRatingSummary = useMemo(() => {
    if (!selectedDriver) return { avg: 0, count: 0 };
    const list = ratings.filter((r) => r.driverId === selectedDriver.id);
    if (list.length === 0) return { avg: 0, count: 0 };
    const avg = list.reduce((acc, r) => acc + r.stars, 0) / list.length;
    return { avg: Number(avg.toFixed(1)), count: list.length };
  }, [ratings, selectedDriver]);

  const simRoutes = useMemo(
    () => (selectedRoute ? [selectedRoute] : []),
    [selectedRoute],
  );
  const simVehicles = useMemo(
    () => (selectedVehicle ? [selectedVehicle] : []),
    [selectedVehicle],
  );

  const simulatedPositions = useSimulatedVehicles(simRoutes, simVehicles, {
    timeScale: 8,
    incidents,
  });

  const currentPosition = simulatedPositions[0] ?? null;

  const myIncidents = useMemo(() => {
    if (!selectedVehicle) return [];
    return incidents.filter(
      (i) =>
        i.vehicleId === selectedVehicle.id ||
        i.driverId === selectedVehicle.driverId ||
        i.routeId === selectedVehicle.routeId,
    );
  }, [incidents, selectedVehicle]);

  const myLostItems = useMemo(() => {
    if (!selectedVehicle) return [];
    return lostItems.filter((item) => item.vehicleId === selectedVehicle.id);
  }, [lostItems, selectedVehicle]);

  async function handleQuickIncident(item: (typeof QUICK_INCIDENTS)[number]) {
    if (!selectedVehicle || !selectedRoute) return;
    setSendingQuick(item.type);
    try {
      const lat = currentPosition?.lat ?? selectedRoute.stops[0]?.lat ?? -15.8402;
      const lng = currentPosition?.lng ?? selectedRoute.stops[0]?.lng ?? -70.0219;

      const created = await createIncident({
        vehicleId: selectedVehicle.id,
        driverId: selectedVehicle.driverId,
        routeId: selectedRoute.id,
        type: item.type,
        description: `${item.description} (${selectedVehicle.code})`,
        lat,
        lng,
        severity: item.severity,
        source: "conductor",
      });
      await publishIncidentEvent(created);
      setIncidents((prev) => [created, ...prev]);

      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([120, 60, 120]);
      }
      toast.success(
        `Alerta de ${item.label.toLowerCase()} enviada a los pasajeros de ${selectedRoute.code}`,
      );
    } catch {
      toast.error("No se pudo enviar el reporte rápido.");
    } finally {
      setSendingQuick(null);
    }
  }

  async function handleAdvanceLostItem(item: LostItem) {
    const transition = NEXT_LOST_STATUS[item.status];
    if (!transition) return;

    setUpdatingLostId(item.id);
    try {
      const updated = await updateLostItemStatus(item.id, transition.next);
      if (updated) {
        setLostItems((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x)),
        );
        toast.success(`Objeto actualizado a "${transition.next}".`);
      }
    } catch {
      toast.error("No se pudo actualizar el estado del objeto.");
    } finally {
      setUpdatingLostId(null);
    }
  }

  // Pantalla 1: Selección de unidad (sin login)
  if (!selectedVehicle || !selectedRoute) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Panel del Conductor · Selecciona tu unidad
          </h1>
          <p className="text-sm text-muted-foreground">
            Elige el vehículo que conduces hoy. Se recordará automáticamente en
            este dispositivo.
          </p>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Buscar unidad por código, placa o ruta"
            value={vehicleQuery}
            onChange={(e) => setVehicleQuery(e.target.value)}
            placeholder="Buscar por código (PUN-L12-034), placa o ruta..."
            className="h-14 pl-11 text-base"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {filteredVehicles.map((vehicle) => {
            const route = routeById.get(vehicle.routeId);
            const driver = driverById.get(vehicle.driverId);
            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => {
                  setDriverVehicleId(vehicle.id);
                  toast.success(`Unidad ${vehicle.code} seleccionada`);
                }}
                className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
              >
                <Card className="h-full transition-colors hover:border-primary hover:bg-secondary/30">
                  <CardContent className="space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-base font-bold text-foreground">
                        <Bus className="size-4 text-primary" aria-hidden="true" />
                        {vehicle.code}
                      </span>
                      <Badge variant="secondary">{vehicle.plate}</Badge>
                    </div>
                    <p className="line-clamp-1 text-xs font-medium text-foreground">
                      {route?.name ?? "Ruta asignada"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {driver?.name ?? "Conductor"}
                    </p>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Pantalla 2: Panel principal del conductor
  return (
    <div
      className={cn(
        "mx-auto max-w-3xl space-y-5 rounded-2xl transition-colors",
        drivingMode && "bg-slate-950 p-4 text-slate-50 sm:p-6",
      )}
    >
      {/* Aviso de seguridad vial */}
      <div
        role="note"
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold",
          drivingMode
            ? "border-amber-400/50 bg-amber-950/60 text-amber-200"
            : "border-amber-300 bg-amber-50 text-amber-950",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <AlertTriangle
            className="size-4 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          Reporta solo cuando el vehículo esté detenido.
        </span>

        <Button
          type="button"
          size="sm"
          variant={drivingMode ? "secondary" : "outline"}
          aria-pressed={drivingMode}
          onClick={() => setDrivingMode((v) => !v)}
          className="min-h-11 shrink-0 gap-1.5 px-3 text-xs font-bold"
        >
          {drivingMode ? (
            <>
              <Sun className="size-4" aria-hidden="true" />
              Modo normal
            </>
          ) : (
            <>
              <Moon className="size-4" aria-hidden="true" />
              Modo conducción
            </>
          )}
        </Button>
      </div>

      {/* Encabezado de unidad y conductor */}
      <Card
        className={cn(
          drivingMode && "border-slate-800 bg-slate-900 text-slate-100",
        )}
      >
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-extrabold">
                {selectedVehicle.code}
              </span>
              <Badge variant="secondary">{selectedVehicle.plate}</Badge>
              <Badge
                style={{ backgroundColor: selectedRoute.color }}
                className="text-white"
              >
                {selectedRoute.code}
              </Badge>
            </div>
            {!drivingMode ? (
              <p className="text-xs text-muted-foreground">
                {selectedRoute.name}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
              <span className="font-semibold">
                {selectedDriver?.name ?? "Conductor"}
              </span>
              <StarRating
                value={driverRatingSummary.avg}
                readOnly
                size="sm"
              />
              <span>
                {driverRatingSummary.avg > 0
                  ? `${driverRatingSummary.avg.toFixed(1)} (${driverRatingSummary.count})`
                  : "Sin calif."}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQrOpen(true)}
              className="min-h-14 gap-1.5 px-4 text-sm font-semibold"
            >
              <QrCode className="size-4 text-primary" aria-hidden="true" />
              Ver QR
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDriverVehicleId(null)}
              className="min-h-14 px-4 text-sm font-semibold"
            >
              Cambiar unidad
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Botón principal enorme (>= 72px) */}
      <Button
        type="button"
        variant="destructive"
        onClick={() => setFormOpen(true)}
        className={cn(
          "w-full gap-3 rounded-2xl text-lg font-extrabold shadow-md",
          drivingMode ? "min-h-[88px] text-xl" : "min-h-[76px]",
        )}
      >
        <Siren className="size-7" aria-hidden="true" />
        <span>Reportar incidente</span>
      </Button>

      {/* Botones rápidos de 1 toque */}
      <section aria-label="Reportes rápidos de un toque" className="space-y-2">
        {!drivingMode ? (
          <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Alerta en 1 toque (ubicación actual de tu unidad)
          </h2>
        ) : null}
        <div className="grid grid-cols-2 gap-2.5">
          {QUICK_INCIDENTS.map((item) => {
            const Icon = item.icon;
            const loading = sendingQuick === item.type;
            return (
              <button
                key={item.type}
                type="button"
                disabled={sendingQuick !== null}
                onClick={() => void handleQuickIncident(item)}
                className={cn(
                  "flex items-center justify-center gap-2.5 rounded-2xl border-2 px-3 font-extrabold transition-transform active:scale-[0.98] disabled:opacity-60",
                  drivingMode
                    ? "min-h-[72px] border-amber-400/70 bg-slate-900 text-base text-white hover:bg-slate-800"
                    : `min-h-[60px] text-sm ${item.btnClass}`,
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span>{loading ? "Enviando..." : item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mapa compacto (oculto texto extra en modo conducción) */}
      <RegionMap
        routes={[selectedRoute]}
        vehicles={simulatedPositions}
        incidents={incidents}
        selectedRouteId={selectedRoute.id}
        focus={
          currentPosition
            ? { lng: currentPosition.lng, lat: currentPosition.lat, zoom: 13.5 }
            : "routes"
        }
        showStops={!drivingMode}
        showRoadStatus
        className={drivingMode ? "h-52" : "h-64"}
      />

      {/* Pestañas: Mis reportes de hoy y Objetos olvidados */}
      {!drivingMode ? (
        <Tabs defaultValue="reportes">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reportes" className="min-h-14 gap-2 text-sm">
              <Siren className="size-4" aria-hidden="true" />
              Mis reportes ({myIncidents.length})
            </TabsTrigger>
            <TabsTrigger value="objetos" className="min-h-14 gap-2 text-sm">
              <Backpack className="size-4" aria-hidden="true" />
              Objetos olvidados ({myLostItems.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reportes" className="space-y-2.5 pt-3">
            {myIncidents.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  Aún no has enviado alertas hoy.
                </CardContent>
              </Card>
            ) : (
              myIncidents.map((inc) => (
                <Card key={inc.id}>
                  <CardContent className="space-y-1.5 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-foreground">
                        {INCIDENT_TYPE_LABELS[inc.type]}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <SeverityBadge severity={inc.severity} />
                        <StatusBadge status={inc.status} />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {inc.description}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="objetos" className="space-y-2.5 pt-3">
            {myLostItems.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  No hay objetos olvidados reportados en {selectedVehicle.code}.
                </CardContent>
              </Card>
            ) : (
              myLostItems.map((item) => {
                const nextAction = NEXT_LOST_STATUS[item.status];
                const showContact = item.status !== "pendiente";

                return (
                  <Card key={item.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-sm font-bold">
                          Seguimiento: {item.id}
                        </CardTitle>
                        <StatusBadge status={item.status} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>

                      {showContact ? (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950">
                          <Phone
                            className="size-4 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>Contacto del pasajero: {item.contact}</span>
                        </div>
                      ) : null}

                      {nextAction ? (
                        <Button
                          type="button"
                          disabled={updatingLostId === item.id}
                          onClick={() => void handleAdvanceLostItem(item)}
                          className="min-h-14 w-full gap-2 text-sm font-bold"
                        >
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                          {updatingLostId === item.id
                            ? "Actualizando..."
                            : nextAction.label}
                        </Button>
                      ) : null}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      ) : null}

      {/* Modal QR de la unidad del conductor */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="size-5 text-primary" aria-hidden="true" />
              QR de unidad {selectedVehicle.code}
            </DialogTitle>
            <DialogDescription>
              Cualquier pasajero puede escanear este QR para ver tu unidad,
              calificar el servicio o compartir su viaje seguro.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-3 py-2">
            <div className="rounded-xl border border-border bg-white p-4">
              <QRCodeSVG
                value={`${typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app")}/pasajero?unidad=${encodeURIComponent(selectedVehicle.code)}`}
                size={210}
                level="M"
                fgColor="#083344"
                bgColor="#FFFFFF"
              />
            </div>
            <p className="text-center text-xs font-semibold text-foreground">
              Placa {selectedVehicle.plate} · {selectedRoute.code}
            </p>
            <Link
              href="/dev/qr"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Ver hoja imprimible de todos los QR (/dev/qr)
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sheet con formulario completo + voz + IA */}
      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[92vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4 sm:px-6"
        >
          <SheetHeader className="text-left">
            <SheetTitle>Reportar incidente · {selectedRoute.code}</SheetTitle>
            <SheetDescription>
              Dicta o describe lo que ocurre para alertar al instante a todos
              los pasajeros.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4">
            <IncidentReportForm
              vehicle={selectedVehicle}
              route={selectedRoute}
              vehiclePosition={currentPosition}
              drivingMode={drivingMode}
              onCreated={(created) => {
                setIncidents((prev) => [created, ...prev]);
                setFormOpen(false);
              }}
              onCancel={() => setFormOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
