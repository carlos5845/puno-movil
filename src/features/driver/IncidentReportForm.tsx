"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  CarFront,
  CloudRain,
  Construction,
  HelpCircle,
  LocateFixed,
  Send,
  ShieldAlert,
  Sparkles,
  TrafficCone,
  Wrench,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AIClassificationBadge,
  classifyText,
  VoiceInputButton,
  type IncidentClassificationResult,
} from "@/features/ai";
import { RegionMap, type VehiclePosition } from "@/features/map";
import { publishIncidentEvent } from "@/features/realtime";
import { INCIDENT_TYPE_LABELS, SEVERITY_LABELS } from "@/lib/constants";
import { createIncident } from "@/lib/data/actions";
import { compressImageToDataUrl } from "@/lib/image";
import {
  incidentSchema,
  severityValues,
  type IncidentInput,
} from "@/lib/schemas";
import type {
  Incident,
  IncidentType,
  Route,
  Severity,
  Vehicle,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_CARDS: {
  type: IncidentType;
  icon: typeof Construction;
  defaultSeverity: Severity;
}[] = [
  { type: "bloqueo", icon: Construction, defaultSeverity: "alta" },
  { type: "accidente", icon: CarFront, defaultSeverity: "critica" },
  { type: "falla_mecanica", icon: Wrench, defaultSeverity: "media" },
  { type: "congestion", icon: TrafficCone, defaultSeverity: "media" },
  { type: "clima", icon: CloudRain, defaultSeverity: "alta" },
  { type: "seguridad", icon: ShieldAlert, defaultSeverity: "alta" },
  { type: "otro", icon: HelpCircle, defaultSeverity: "baja" },
];

function mapTextToIncidentType(text: string): IncidentType | null {
  const lower = text.toLowerCase();
  if (lower.includes("bloqueo") || lower.includes("paro") || lower.includes("piedra")) {
    return "bloqueo";
  }
  if (lower.includes("accidente") || lower.includes("choque") || lower.includes("herido")) {
    return "accidente";
  }
  if (lower.includes("llanta") || lower.includes("motor") || lower.includes("falla") || lower.includes("mecanic")) {
    return "falla_mecanica";
  }
  if (lower.includes("trafico") || lower.includes("tráfico") || lower.includes("congestion") || lower.includes("cola")) {
    return "congestion";
  }
  if (lower.includes("lluvia") || lower.includes("graniz") || lower.includes("neblina") || lower.includes("viento")) {
    return "clima";
  }
  if (lower.includes("robo") || lower.includes("asalto") || lower.includes("seguridad")) {
    return "seguridad";
  }
  return null;
}

export type IncidentReportFormProps = {
  vehicle: Vehicle;
  route: Route;
  vehiclePosition: VehiclePosition | null;
  drivingMode?: boolean;
  onCreated?: (incident: Incident) => void;
  onCancel?: () => void;
};

export function IncidentReportForm({
  vehicle,
  route,
  vehiclePosition,
  drivingMode = false,
  onCreated,
  onCancel,
}: IncidentReportFormProps) {
  const defaultLat =
    vehiclePosition?.lat ?? route.stops[0]?.lat ?? -15.8402;
  const defaultLng =
    vehiclePosition?.lng ?? route.stops[0]?.lng ?? -70.0219;

  const [classifying, setClassifying] = useState(false);
  const [aiResult, setAiResult] = useState<IncidentClassificationResult | null>(
    null,
  );
  const [locatingGps, setLocatingGps] = useState(false);
  const [usingRealGps, setUsingRealGps] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>("");
  const [photoName, setPhotoName] = useState<string | null>(null);

  const form = useForm<
    z.input<typeof incidentSchema>,
    unknown,
    IncidentInput
  >({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      vehicleId: vehicle.id,
      driverId: vehicle.driverId,
      routeId: route.id,
      type: "bloqueo",
      description: "",
      lat: defaultLat,
      lng: defaultLng,
      severity: "alta",
      source: "conductor",
    },
  });

  const selectedType = useWatch({ control: form.control, name: "type" });
  const selectedSeverity = useWatch({
    control: form.control,
    name: "severity",
  });
  const currentLat = useWatch({ control: form.control, name: "lat" });
  const currentLng = useWatch({ control: form.control, name: "lng" });

  useEffect(() => {
    if (!usingRealGps && vehiclePosition) {
      form.setValue("lat", vehiclePosition.lat);
      form.setValue("lng", vehiclePosition.lng);
    }
  }, [form, usingRealGps, vehiclePosition]);

  async function runClassification(text: string) {
    if (text.trim().length < 6) {
      toast.error("Dicta o escribe al menos una frase breve del incidente.");
      return;
    }
    setClassifying(true);
    try {
      const result = await classifyText(text, "incidente");
      setAiResult(result);
      const inferredType = mapTextToIncidentType(text) ?? result.category;
      form.setValue("type", inferredType, { shouldValidate: true });
      form.setValue("severity", result.severity, { shouldValidate: true });
      toast.success("Incidente clasificado. Puedes ajustar tipo o gravedad.");
    } catch {
      toast.error(
        "No se pudo clasificar automáticamente; completa los campos manualmente.",
      );
    } finally {
      setClassifying(false);
    }
  }

  function handleUseRealGps() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toast.error("GPS no disponible en este navegador.");
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocatingGps(false);
        setUsingRealGps(true);
        form.setValue("lat", pos.coords.latitude, { shouldValidate: true });
        form.setValue("lng", pos.coords.longitude, { shouldValidate: true });
        toast.success("Ubicación actualizada con GPS real.");
      },
      () => {
        setLocatingGps(false);
        toast.error(
          "No pudimos leer el GPS. Seguimos usando la posición de tu unidad.",
        );
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  const previewIncident = useMemo<Incident>(
    () => ({
      id: "preview-incident",
      routeId: route.id,
      vehicleId: vehicle.id,
      driverId: vehicle.driverId,
      type: selectedType ?? "bloqueo",
      description: "Ubicación seleccionada del incidente",
      lat: currentLat ?? defaultLat,
      lng: currentLng ?? defaultLng,
      severity: selectedSeverity ?? "alta",
      status: "reportado",
      source: "conductor",
      createdAt: new Date().toISOString(),
    }),
    [
      currentLat,
      currentLng,
      defaultLat,
      defaultLng,
      route.id,
      selectedSeverity,
      selectedType,
      vehicle.driverId,
      vehicle.id,
    ],
  );

  async function handleSubmit(values: IncidentInput) {
    try {
      const created = await createIncident({
        ...values,
        photoUrl: photoDataUrl || values.photoUrl || "",
        source: "conductor",
      });
      await publishIncidentEvent(created);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([140, 80, 140]);
      }
      toast.success(`Alerta enviada a los pasajeros de la ruta ${route.code}`);
      onCreated?.(created);
    } catch {
      toast.error("No se pudo enviar la alerta. Revisa los datos.");
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className={cn(
        "space-y-4",
        drivingMode && "text-slate-100",
      )}
    >
      <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
        <AlertTriangle className="size-4 shrink-0 text-amber-600" aria-hidden="true" />
        <span>Reporta solo cuando el vehículo esté detenido.</span>
      </div>

      {/* Descripción + Voz + IA */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="driver-inc-desc" className="text-sm font-bold">
            ¿Qué ocurre en la vía?
          </Label>
          <VoiceInputButton
            onTranscript={(text) => {
              form.setValue("description", text, { shouldValidate: true });
              void runClassification(text);
            }}
          />
        </div>
        <Textarea
          id="driver-inc-desc"
          rows={3}
          placeholder="Ej. Hay un bloqueo con piedras en la salida a Juliaca, pasando el óvalo..."
          className="text-base"
          {...form.register("description")}
        />
        {form.formState.errors.description ? (
          <p className="text-xs text-destructive">
            {form.formState.errors.description.message}
          </p>
        ) : null}

        <Button
          type="button"
          variant="secondary"
          disabled={classifying}
          onClick={() => void runClassification(form.getValues("description"))}
          className="min-h-14 w-full gap-2 text-sm font-semibold"
        >
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          {classifying
            ? "Clasificando incidente..."
            : "Clasificar con IA (precompletar tipo y gravedad)"}
        </Button>

        {aiResult ? <AIClassificationBadge classification={aiResult} /> : null}
      </div>

      {/* Tarjetas grandes de tipo de incidente */}
      <div className="space-y-2">
        <Label className="text-sm font-bold">Tipo de incidente</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TYPE_CARDS.map(({ type, icon: Icon, defaultSeverity }) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  form.setValue("type", type, { shouldValidate: true });
                  form.setValue("severity", defaultSeverity, {
                    shouldValidate: true,
                  });
                }}
                className={cn(
                  "flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="leading-tight">
                  {INCIDENT_TYPE_LABELS[type]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gravedad */}
      <div className="space-y-2">
        <Label className="text-sm font-bold">Gravedad</Label>
        <div className="grid grid-cols-4 gap-2">
          {severityValues.map((sev) => {
            const active = selectedSeverity === sev;
            return (
              <button
                key={sev}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  form.setValue("severity", sev, { shouldValidate: true })
                }
                className={cn(
                  "min-h-14 rounded-xl border text-xs font-bold uppercase transition-colors sm:text-sm",
                  active
                    ? "border-amber-500 bg-amber-400 text-amber-950"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {SEVERITY_LABELS[sev]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ubicación automática + mini mapa */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-sm font-bold">
            Ubicación ({usingRealGps ? "GPS real" : "Posición de la unidad"})
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={locatingGps}
            onClick={handleUseRealGps}
            className="min-h-11 gap-1.5 text-xs"
          >
            <LocateFixed className="size-4" aria-hidden="true" />
            {locatingGps ? "Obteniendo GPS..." : "Usar GPS real"}
          </Button>
        </div>

        <RegionMap
          routes={[route]}
          incidents={[previewIncident]}
          selectedRouteId={route.id}
          focus={{
            lng: currentLng ?? defaultLng,
            lat: currentLat ?? defaultLat,
            zoom: 14,
          }}
          showStops={false}
          showRoadStatus={false}
          onMapClick={({ lng, lat }) => {
            setUsingRealGps(true);
            form.setValue("lat", lat, { shouldValidate: true });
            form.setValue("lng", lng, { shouldValidate: true });
          }}
          className="h-44"
        />
        <p className="text-[11px] text-muted-foreground">
          Coordenadas: {(currentLat ?? defaultLat).toFixed(4)},{" "}
          {(currentLng ?? defaultLng).toFixed(4)} (toca el mapa si deseas
          ajustar el punto).
        </p>
      </div>

      {/* Foto opcional */}
      {!drivingMode ? (
        <div className="space-y-1.5">
          <Label htmlFor="driver-inc-photo">
            Foto opcional (PNG, JPG, WebP, GIF o cámara)
          </Label>
          <Input
            id="driver-inc-photo"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) {
                setPhotoDataUrl("");
                setPhotoName(null);
                form.setValue("photoUrl", "");
                return;
              }
              setProcessingPhoto(true);
              try {
                const compressed = await compressImageToDataUrl(file);
                setPhotoDataUrl(compressed);
                setPhotoName(file.name);
                form.setValue("photoUrl", compressed, { shouldValidate: true });
                toast.success("Foto lista para enviarse.");
              } catch (err) {
                toast.error(
                  err instanceof Error
                    ? err.message
                    : "No se pudo procesar la foto.",
                );
              } finally {
                setProcessingPhoto(false);
              }
            }}
            className="h-12"
          />
          {processingPhoto ? (
            <p className="text-xs font-medium text-primary">
              Procesando imagen...
            </p>
          ) : null}
          {photoDataUrl ? (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Adjuntada: {photoName ?? "Imagen"}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoDataUrl}
                alt="Vista previa de la evidencia"
                className="max-h-36 rounded-lg border border-border object-cover"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Acciones */}
      <div className="flex gap-2 pt-1">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="min-h-14 flex-1 text-base"
          >
            Cancelar
          </Button>
        ) : null}
        <Button
          type="submit"
          variant="destructive"
          disabled={form.formState.isSubmitting || processingPhoto}
          className="min-h-14 flex-[2] gap-2 text-base font-bold"
        >
          <Send className="size-5" aria-hidden="true" />
          {processingPhoto
            ? "Procesando foto..."
            : form.formState.isSubmitting
              ? "Enviando..."
              : "Enviar alerta"}
        </Button>
      </div>
    </form>
  );
}
