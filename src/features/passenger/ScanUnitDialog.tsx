"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Backpack,
  Camera,
  CheckCircle2,
  Copy,
  Keyboard,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { StarRating } from "@/components/shared/StarRating";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AIClassificationBadge,
  classifyText,
  VoiceInputButton,
} from "@/features/ai";
import {
  REPORT_CATEGORY_LABELS,
  SEVERITY_LABELS,
} from "@/lib/constants";
import { getVehicleByCode } from "@/lib/data";
import {
  createLostItem,
  createPassengerReport,
  createRating,
} from "@/lib/data/actions";
import {
  lostItemSchema,
  passengerReportSchema,
  ratingSchema,
  reportCategoryValues,
  severityValues,
  type LostItemInput,
  type PassengerReportInput,
  type RatingInput,
} from "@/lib/schemas";
import type {
  AIClassification,
  Company,
  Driver,
  LostItem,
  Rating,
  Route,
  Vehicle,
} from "@/lib/types";
import { readPhotoAsDataUrl } from "./lib/photo";
import {
  encodeSafeTripToken,
  extractVehicleCodeFromQr,
} from "./lib/safeTrip";

const QrScanner = dynamic(
  () => import("@yudiel/react-qr-scanner").then((mod) => mod.Scanner),
  { ssr: false },
);

type UnitActionTab = "menu" | "calificar" | "reportar" | "objeto" | "viaje";

const RATING_CHIPS = [
  "Amable",
  "Puntual",
  "Conduce bien",
  "Música alta",
  "No respetó paradero",
] as const;

const DEMO_CODES = [
  "PUN-L12-034",
  "JUL-L07-102",
  "PUN-INT-301",
  "PUN-LAC-011",
] as const;

export type ScanUnitDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCode?: string | null;
  routes: Route[];
  drivers: Driver[];
  companies: Company[];
  ratings: Rating[];
  onRatingCreated?: (rating: Rating) => void;
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ScanUnitDialog({
  open,
  onOpenChange,
  initialCode,
  routes,
  drivers,
  companies,
  ratings,
  onRatingCreated,
}: ScanUnitDialogProps) {
  const [scanTab, setScanTab] = useState<"qr" | "manual">("manual");
  const [codeInput, setCodeInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [actionTab, setActionTab] = useState<UnitActionTab>("menu");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Estado IA para reporte
  const [classifying, setClassifying] = useState(false);
  const [aiResult, setAiResult] = useState<AIClassification | null>(null);
  const [reportPhoto, setReportPhoto] = useState<string>("");
  const [lostPhoto, setLostPhoto] = useState<string>("");
  const [createdLostItem, setCreatedLostItem] = useState<LostItem | null>(null);
  const [safeTripToken, setSafeTripToken] = useState<string | null>(null);

  // Formularios
  const ratingForm = useForm<RatingInput>({
    resolver: zodResolver(ratingSchema),
    defaultValues: { vehicleId: "", driverId: "", stars: 5, comment: "" },
  });
  const watchedStars = useWatch({
    control: ratingForm.control,
    name: "stars",
  });

  const reportForm = useForm<PassengerReportInput>({
    resolver: zodResolver(passengerReportSchema),
    defaultValues: {
      vehicleId: "",
      driverId: "",
      category: "maltrato",
      severity: "media",
      description: "",
      photoUrl: "",
    },
  });

  const lostForm = useForm<LostItemInput>({
    resolver: zodResolver(lostItemSchema),
    defaultValues: {
      vehicleId: "",
      description: "",
      photoUrl: "",
      contact: "",
    },
  });

  const lookupVehicle = useCallback(
    async (rawCode: string) => {
      const normalized = extractVehicleCodeFromQr(rawCode);
      if (!normalized) {
        setLookupError("Ingresa un código de unidad válido (ej. PUN-L12-034).");
        return;
      }

      setSearching(true);
      setLookupError(null);
      try {
        const found = await getVehicleByCode(normalized);
        if (!found) {
          setVehicle(null);
          setLookupError(
            `No encontramos la unidad "${normalized}". Verifica el código impreso en el vehículo.`,
          );
          return;
        }
        setVehicle(found);
        setActionTab("menu");
        setSuccessMessage(null);
        setCreatedLostItem(null);
        setAiResult(null);
        setReportPhoto("");
        setLostPhoto("");
        setSafeTripToken(encodeSafeTripToken(found.code));

        ratingForm.reset({
          vehicleId: found.id,
          driverId: found.driverId,
          stars: 5,
          comment: "",
        });
        reportForm.reset({
          vehicleId: found.id,
          driverId: found.driverId,
          category: "maltrato",
          severity: "media",
          description: "",
          photoUrl: "",
        });
        lostForm.reset({
          vehicleId: found.id,
          description: "",
          photoUrl: "",
          contact: "",
        });
      } catch {
        setLookupError("Error al consultar la unidad. Intenta nuevamente.");
      } finally {
        setSearching(false);
      }
    },
    [lostForm, ratingForm, reportForm],
  );

  useEffect(() => {
    if (!open || !initialCode) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      setCodeInput(initialCode);
      void lookupVehicle(initialCode);
    });
    return () => {
      cancelled = true;
    };
  }, [initialCode, lookupVehicle, open]);

  const driver = useMemo(
    () => (vehicle ? drivers.find((d) => d.id === vehicle.driverId) : null),
    [drivers, vehicle],
  );

  const company = useMemo(
    () => (vehicle ? companies.find((c) => c.id === vehicle.companyId) : null),
    [companies, vehicle],
  );

  const route = useMemo(
    () => (vehicle ? routes.find((r) => r.id === vehicle.routeId) : null),
    [routes, vehicle],
  );

  const unitRatingSummary = useMemo(() => {
    if (!vehicle) return { avg: 0, count: 0 };
    const unitRatings = ratings.filter((r) => r.vehicleId === vehicle.id);
    if (unitRatings.length === 0) return { avg: 0, count: 0 };
    const avg =
      unitRatings.reduce((acc, r) => acc + r.stars, 0) / unitRatings.length;
    return { avg: Number(avg.toFixed(1)), count: unitRatings.length };
  }, [ratings, vehicle]);

  function triggerSuccess(message: string) {
    setSuccessMessage(message);
    toast.success(message);
  }

  function handleChipClick(chip: string) {
    const current = ratingForm.getValues("comment") ?? "";
    if (current.includes(chip)) return;
    const next = current ? `${current}. ${chip}` : chip;
    ratingForm.setValue("comment", next, { shouldValidate: true });
  }

  async function handleSubmitRating(values: RatingInput) {
    try {
      const created = await createRating(values);
      onRatingCreated?.(created);
      triggerSuccess("¡Gracias! Tu calificación fue registrada.");
      setActionTab("menu");
    } catch {
      toast.error("No se pudo guardar la calificación.");
    }
  }

  async function handleClassifyReport() {
    const desc = reportForm.getValues("description");
    if (!desc || desc.trim().length < 6) {
      toast.error("Escribe primero una breve descripción del incidente.");
      return;
    }
    setClassifying(true);
    try {
      const result = await classifyText(desc, "reporte");
      setAiResult(result);
      reportForm.setValue("category", result.category, {
        shouldValidate: true,
      });
      reportForm.setValue("severity", result.severity, {
        shouldValidate: true,
      });
      toast.success("Reporte clasificado automáticamente. Puedes ajustarlo.");
    } catch {
      toast.error("No se pudo clasificar automáticamente.");
    } finally {
      setClassifying(false);
    }
  }

  async function handleSubmitReport(values: PassengerReportInput) {
    try {
      await createPassengerReport(
        {
          ...values,
          photoUrl: reportPhoto || values.photoUrl || "",
        },
        aiResult ?? undefined,
      );
      triggerSuccess("Reporte anónimo enviado a la bandeja de atención.");
      setActionTab("menu");
    } catch {
      toast.error("No se pudo enviar el reporte. Revisa los campos.");
    }
  }

  async function handleSubmitLostItem(values: LostItemInput) {
    try {
      const created = await createLostItem({
        ...values,
        photoUrl: lostPhoto || values.photoUrl || "",
      });
      setCreatedLostItem(created);
      triggerSuccess(`Objeto registrado. Seguimiento: ${created.id}`);
    } catch {
      toast.error("No se pudo registrar el objeto olvidado.");
    }
  }

  async function handlePhotoUpload(
    file: File | undefined,
    target: "report" | "lost",
  ) {
    if (!file) return;
    try {
      const dataUrl = await readPhotoAsDataUrl(file);
      if (target === "report") {
        setReportPhoto(dataUrl);
      } else {
        setLostPhoto(dataUrl);
      }
      toast.success("Foto adjuntada correctamente.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al cargar la foto.",
      );
    }
  }

  const safeTripUrl = useMemo(() => {
    if (!safeTripToken) return "";
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app");
    return `${origin}/viaje/${safeTripToken}`;
  }, [safeTripToken]);

  const whatsappUrl = useMemo(() => {
    if (!vehicle || !safeTripUrl) return "";
    const routeLabel = route ? route.code : "transporte público";
    const text = `Estoy viajando en PunoMóvil 🚌 Unidad ${vehicle.code} (placa ${vehicle.plate}), ${routeLabel}.\nSigue mi viaje aquí: ${safeTripUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [route, safeTripUrl, vehicle]);

  async function handleCopySafeTrip() {
    if (!safeTripUrl) return;
    try {
      await navigator.clipboard.writeText(safeTripUrl);
      toast.success("Enlace de viaje seguro copiado.");
    } catch {
      toast.error("No se pudo copiar el enlace.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="size-5 text-primary" aria-hidden="true" />
            {vehicle ? `Unidad ${vehicle.code}` : "Escanear o buscar unidad"}
          </DialogTitle>
          <DialogDescription>
            {vehicle
              ? "Identifica tu vehículo, califica el servicio, reporta o comparte tu viaje."
              : "Escanea el QR dentro de la combi/bus/lancha o escribe su código."}
          </DialogDescription>
        </DialogHeader>

        {/* Confirmación animada */}
        <AnimatePresence>
          {successMessage ? (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-900"
            >
              <CheckCircle2
                className="size-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{successMessage}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Paso 1: Escaneo o búsqueda manual */}
        {!vehicle ? (
          <div className="space-y-4">
            <Tabs
              value={scanTab}
              onValueChange={(v) => setScanTab(v as "qr" | "manual")}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="qr" className="min-h-11 gap-1.5">
                  <Camera className="size-4" aria-hidden="true" />
                  Escanear QR
                </TabsTrigger>
                <TabsTrigger value="manual" className="min-h-11 gap-1.5">
                  <Keyboard className="size-4" aria-hidden="true" />
                  Ingresar código
                </TabsTrigger>
              </TabsList>

              <TabsContent value="qr" className="space-y-2 pt-2">
                <div className="overflow-hidden rounded-xl border border-border bg-black">
                  <QrScanner
                    constraints={{ facingMode: "environment" }}
                    onScan={(detected) => {
                      const raw = detected[0]?.rawValue;
                      if (raw) {
                        setCodeInput(extractVehicleCodeFromQr(raw));
                        void lookupVehicle(raw);
                      }
                    }}
                    onError={() => {
                      toast.info(
                        "Sin acceso a la cámara. Cambiando a ingreso manual.",
                      );
                      setScanTab("manual");
                    }}
                  />
                </div>
                <p className="text-center text-xs text-muted-foreground">
                  Apunta al código QR ubicado en el interior de la unidad.
                </p>
              </TabsContent>

              <TabsContent value="manual" className="space-y-3 pt-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void lookupVehicle(codeInput);
                  }}
                  className="space-y-3"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="vehicle-code-input">
                      Código de la unidad
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="vehicle-code-input"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        placeholder="Ej. PUN-L12-034"
                        className="h-11 uppercase"
                        autoComplete="off"
                      />
                      <Button
                        type="submit"
                        disabled={searching}
                        className="min-h-11 px-4"
                      >
                        <Search className="mr-1.5 size-4" aria-hidden="true" />
                        {searching ? "Buscando..." : "Buscar"}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-muted-foreground">
                      Códigos de prueba rápida:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {DEMO_CODES.map((demoCode) => (
                        <Button
                          key={demoCode}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setCodeInput(demoCode);
                            void lookupVehicle(demoCode);
                          }}
                          className="h-9 text-xs"
                        >
                          {demoCode}
                        </Button>
                      ))}
                    </div>
                  </div>
                </form>
              </TabsContent>
            </Tabs>

            {lookupError ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                {lookupError}
              </p>
            ) : null}
          </div>
        ) : (
          /* Paso 2: Ficha de la unidad y 4 acciones */
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-12 border border-border">
                    {driver?.photoUrl ? (
                      <AvatarImage src={driver.photoUrl} alt={driver.name} />
                    ) : null}
                    <AvatarFallback className="bg-primary text-sm font-bold text-primary-foreground">
                      {driver ? getInitials(driver.name) : "PM"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {driver?.name ?? "Conductor asignado"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {company?.name ?? "Empresa regional"}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-[11px]">
                        Placa: {vehicle.plate}
                      </Badge>
                      {route ? (
                        <Badge variant="outline" className="text-[11px]">
                          {route.code}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setVehicle(null);
                    setActionTab("menu");
                    setSuccessMessage(null);
                  }}
                  className="text-xs"
                >
                  Cambiar
                </Button>
              </div>

              <Separator className="my-3" />

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <StarRating
                    value={unitRatingSummary.avg}
                    readOnly
                    size="sm"
                  />
                  <span className="font-semibold text-foreground">
                    {unitRatingSummary.avg > 0
                      ? unitRatingSummary.avg.toFixed(1)
                      : "Sin calif."}
                  </span>
                </div>
                <span className="text-muted-foreground">
                  {unitRatingSummary.count}{" "}
                  {unitRatingSummary.count === 1
                    ? "calificación"
                    : "calificaciones"}
                </span>
              </div>
            </div>

            {/* Menú de 4 acciones grandes */}
            {actionTab === "menu" ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActionTab("calificar")}
                  className="flex h-20 flex-col items-center justify-center gap-1.5 border-amber-200 bg-amber-50/50 text-amber-950 hover:bg-amber-100/70"
                >
                  <Star className="size-5 text-amber-500" aria-hidden="true" />
                  <span className="text-sm font-semibold">Calificar</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActionTab("reportar")}
                  className="flex h-20 flex-col items-center justify-center gap-1.5 border-red-200 bg-red-50/50 text-red-950 hover:bg-red-100/70"
                >
                  <AlertTriangle
                    className="size-5 text-red-600"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">Reportar</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActionTab("objeto")}
                  className="flex h-20 flex-col items-center justify-center gap-1.5 border-cyan-200 bg-cyan-50/50 text-cyan-950 hover:bg-cyan-100/70"
                >
                  <Backpack
                    className="size-5 text-primary"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">Objeto olvidado</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActionTab("viaje")}
                  className="flex h-20 flex-col items-center justify-center gap-1.5 border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:bg-emerald-100/70"
                >
                  <ShieldCheck
                    className="size-5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">Viaje seguro</span>
                </Button>
              </div>
            ) : null}

            {/* Acción 1: Calificar */}
            {actionTab === "calificar" ? (
              <form
                onSubmit={ratingForm.handleSubmit(handleSubmitRating)}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Calificar viaje</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActionTab("menu")}
                  >
                    Volver
                  </Button>
                </div>

                <div className="flex flex-col items-center gap-1 py-1">
                  <StarRating
                    value={watchedStars ?? 5}
                    onChange={(val) =>
                      ratingForm.setValue("stars", val, {
                        shouldValidate: true,
                      })
                    }
                    size="lg"
                  />
                  <span className="text-xs text-muted-foreground">
                    Toca las estrellas (1 a 5)
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {RATING_CHIPS.map((chip) => (
                    <Button
                      key={chip}
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleChipClick(chip)}
                      className="h-9 text-xs"
                    >
                      + {chip}
                    </Button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rating-comment">Comentario (opcional)</Label>
                  <Textarea
                    id="rating-comment"
                    rows={2}
                    placeholder="¿Cómo fue el servicio?"
                    {...ratingForm.register("comment")}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={ratingForm.formState.isSubmitting}
                  className="min-h-11 w-full"
                >
                  {ratingForm.formState.isSubmitting
                    ? "Guardando..."
                    : "Enviar calificación"}
                </Button>
              </form>
            ) : null}

            {/* Acción 2: Reportar conductor (anónimo) */}
            {actionTab === "reportar" ? (
              <form
                onSubmit={reportForm.handleSubmit(handleSubmitReport)}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold">Reportar conductor</h3>
                    <p className="text-[11px] text-muted-foreground">
                      Tu reporte es 100 % anónimo.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActionTab("menu")}
                  >
                    Volver
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="report-desc">¿Qué ocurrió?</Label>
                    <VoiceInputButton
                      onTranscript={(text) =>
                        reportForm.setValue("description", text, {
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                  <Textarea
                    id="report-desc"
                    rows={3}
                    placeholder="Ej. El chofer iba hablando por celular y no respetó el paradero..."
                    {...reportForm.register("description")}
                  />
                  {reportForm.formState.errors.description ? (
                    <p className="text-xs text-destructive">
                      {reportForm.formState.errors.description.message}
                    </p>
                  ) : null}

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={classifying}
                    onClick={handleClassifyReport}
                    className="min-h-10 w-full gap-1.5"
                  >
                    <Sparkles className="size-4 text-primary" aria-hidden="true" />
                    {classifying
                      ? "Clasificando con IA..."
                      : "Clasificar con IA"}
                  </Button>
                </div>

                {aiResult ? (
                  <AIClassificationBadge classification={aiResult} />
                ) : null}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="report-category">Categoría</Label>
                    <select
                      id="report-category"
                      className="h-11 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                      {...reportForm.register("category")}
                    >
                      {reportCategoryValues.map((cat) => (
                        <option key={cat} value={cat}>
                          {REPORT_CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="report-severity">Gravedad</Label>
                    <select
                      id="report-severity"
                      className="h-11 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                      {...reportForm.register("severity")}
                    >
                      {severityValues.map((sev) => (
                        <option key={sev} value={sev}>
                          {SEVERITY_LABELS[sev]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="report-photo">
                    Foto de evidencia (opcional: PNG, JPG, WebP, GIF o cámara)
                  </Label>
                  <Input
                    id="report-photo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                    onChange={(e) =>
                      void handlePhotoUpload(e.target.files?.[0], "report")
                    }
                    className="h-11"
                  />
                  {reportPhoto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={reportPhoto}
                      alt="Vista previa de evidencia"
                      className="max-h-32 rounded-lg border border-border object-cover"
                    />
                  ) : null}
                </div>

                <Button
                  type="submit"
                  variant="destructive"
                  disabled={reportForm.formState.isSubmitting}
                  className="min-h-11 w-full"
                >
                  {reportForm.formState.isSubmitting
                    ? "Enviando reporte..."
                    : "Enviar reporte anónimo"}
                </Button>
              </form>
            ) : null}

            {/* Acción 3: Objeto olvidado */}
            {actionTab === "objeto" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Objeto olvidado</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActionTab("menu")}
                  >
                    Volver
                  </Button>
                </div>

                {createdLostItem ? (
                  <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm">
                    <p className="font-semibold text-emerald-950">
                      Registro creado correctamente
                    </p>
                    <p className="text-xs text-emerald-900">
                      Número de seguimiento:{" "}
                      <strong className="font-mono">{createdLostItem.id}</strong>
                    </p>
                    <div className="flex items-center gap-2 text-xs">
                      <span>Estado actual:</span>
                      <StatusBadge status={createdLostItem.status} />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCreatedLostItem(null);
                        lostForm.reset({
                          vehicleId: vehicle.id,
                          description: "",
                          photoUrl: "",
                          contact: "",
                        });
                      }}
                      className="mt-2 min-h-10"
                    >
                      Registrar otro objeto
                    </Button>
                  </div>
                ) : (
                  <form
                    onSubmit={lostForm.handleSubmit(handleSubmitLostItem)}
                    className="space-y-3"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="lost-desc">Describe tu objeto</Label>
                      <Textarea
                        id="lost-desc"
                        rows={3}
                        placeholder="Ej. Mochila negra con cuadernos dejada en el asiento trasero..."
                        {...lostForm.register("description")}
                      />
                      {lostForm.formState.errors.description ? (
                        <p className="text-xs text-destructive">
                          {lostForm.formState.errors.description.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="lost-contact">
                        Teléfono o correo de contacto
                      </Label>
                      <Input
                        id="lost-contact"
                        placeholder="Ej. 951-234-567"
                        className="h-11"
                        {...lostForm.register("contact")}
                      />
                      {lostForm.formState.errors.contact ? (
                        <p className="text-xs text-destructive">
                          {lostForm.formState.errors.contact.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="lost-photo">
                        Foto referencial (opcional: PNG, JPG, WebP, GIF)
                      </Label>
                      <Input
                        id="lost-photo"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                        onChange={(e) =>
                          void handlePhotoUpload(e.target.files?.[0], "lost")
                        }
                        className="h-11"
                      />
                      {lostPhoto ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={lostPhoto}
                          alt="Vista previa del objeto"
                          className="max-h-32 rounded-lg border border-border object-cover"
                        />
                      ) : null}
                    </div>

                    <Button
                      type="submit"
                      disabled={lostForm.formState.isSubmitting}
                      className="min-h-11 w-full"
                    >
                      {lostForm.formState.isSubmitting
                        ? "Registrando..."
                        : "Registrar objeto olvidado"}
                    </Button>
                  </form>
                )}
              </div>
            ) : null}

            {/* Acción 4: Viaje seguro */}
            {actionTab === "viaje" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Compartir viaje seguro</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActionTab("menu")}
                  >
                    Volver
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  Envía este enlace a un familiar. No contiene tus datos
                  personales: solo la placa, ruta y posición de la unidad{" "}
                  <strong>{vehicle.code}</strong>.
                </p>

                <div className="rounded-lg border border-border bg-muted p-2.5 font-mono text-xs break-all">
                  {safeTripUrl}
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopySafeTrip}
                    className="min-h-11 gap-1.5"
                  >
                    <Copy className="size-4" aria-hidden="true" />
                    Copiar enlace
                  </Button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <Share2 className="size-4" aria-hidden="true" />
                    Compartir por WhatsApp
                  </a>
                </div>

                {safeTripToken ? (
                  <Link
                    href={`/viaje/${safeTripToken}`}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-primary/40 text-sm font-medium text-primary hover:bg-secondary/40"
                  >
                    Abrir vista previa del viaje seguro
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
