import { z } from "zod";

export type TransportType =
  | "urbano"
  | "interurbano"
  | "interprovincial"
  | "lacustre";

export type Role = "pasajero" | "conductor" | "admin";

/** Coordenada GeoJSON / MapLibre: [longitud, latitud] */
export type LngLat = [number, number];

export type City = {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
};

export type Company = {
  id: string;
  slug: string;
  name: string;
  citySlug: string;
  phone?: string;
};

export type Stop = {
  id: string;
  routeId: string;
  name: string;
  lat: number;
  lng: number;
  order: number;
};

export type Route = {
  id: string;
  slug: string;
  code: string;
  name: string;
  citySlug: string;
  companyId: string;
  type: TransportType;
  color: string;
  fare: number;
  /** Coordenadas [lng, lat] compatibles con MapLibre y Turf */
  path: LngLat[];
  stops: Stop[];
  frequencyMin: number;
  schedule: string;
};

export type Driver = {
  id: string;
  name: string;
  companyId: string;
  licenseNumber: string;
  photoUrl?: string;
};

export type Vehicle = {
  id: string;
  /** Código identificador visible en QR/unidad, ej. PUN-L12-034 */
  code: string;
  plate: string;
  routeId: string;
  companyId: string;
  driverId: string;
  capacity: number;
};

export type StarRating = 1 | 2 | 3 | 4 | 5;

export type Rating = {
  id: string;
  vehicleId: string;
  driverId: string;
  stars: StarRating;
  comment?: string;
  createdAt: string; // ISO
};

export type ReportCategory =
  | "maltrato"
  | "conduccion_peligrosa"
  | "cobro_indebido"
  | "incumplimiento_ruta"
  | "acoso"
  | "otro";

export type Severity = "baja" | "media" | "alta" | "critica";

export type ReportStatus =
  | "pendiente"
  | "en_atencion"
  | "resuelto"
  | "descartado";

export type AIClassification = {
  category: ReportCategory;
  severity: Severity;
  suggestedAction: string;
  confidence: number;
};

export type PassengerReport = {
  id: string;
  vehicleId: string;
  driverId: string;
  category: ReportCategory;
  severity: Severity;
  description: string;
  photoUrl?: string;
  status: ReportStatus;
  ai?: AIClassification;
  createdAt: string; // ISO
};

export type LostItemStatus =
  | "pendiente"
  | "encontrado"
  | "en_coordinacion"
  | "devuelto";

export type LostItem = {
  id: string;
  vehicleId: string;
  description: string;
  photoUrl?: string;
  contact: string;
  status: LostItemStatus;
  createdAt: string; // ISO
};

export type IncidentType =
  | "accidente"
  | "falla_mecanica"
  | "congestion"
  | "bloqueo"
  | "seguridad"
  | "clima"
  | "otro";

export type IncidentStatus = "reportado" | "en_atencion" | "resuelto";

export type IncidentSource = "conductor" | "admin" | "ia";

export type Incident = {
  id: string;
  vehicleId?: string;
  driverId?: string;
  routeId?: string;
  type: IncidentType;
  description: string;
  photoUrl?: string;
  lat: number;
  lng: number;
  severity: Severity;
  status: IncidentStatus;
  source: IncidentSource;
  createdAt: string; // ISO
};

export type RoadStatus = "libre" | "riesgo" | "bloqueada";

export type IncidentFilters = {
  status?: IncidentStatus;
  type?: IncidentType;
  severity?: Severity;
  routeId?: string;
};

export type ReportFilters = {
  status?: ReportStatus;
  category?: ReportCategory;
  severity?: Severity;
  vehicleId?: string;
  driverId?: string;
};

export type LostItemFilters = {
  status?: LostItemStatus;
  vehicleId?: string;
};

export type DriverStats = {
  driverId: string;
  driverName: string;
  companyId: string;
  averageStars: number;
  ratingsCount: number;
  reportsCount: number;
  criticalReportsCount: number;
};

export type CompanyStats = {
  companyId: string;
  companyName: string;
  citySlug: string;
  routesCount: number;
  vehiclesCount: number;
  averageStars: number;
  ratingsCount: number;
  reportsCount: number;
  openReportsCount: number;
};

// ============================================================================
// Esquemas Zod para formularios
// ============================================================================

export const reportCategoryValues = [
  "maltrato",
  "conduccion_peligrosa",
  "cobro_indebido",
  "incumplimiento_ruta",
  "acoso",
  "otro",
] as const;

export const severityValues = ["baja", "media", "alta", "critica"] as const;

export const incidentTypeValues = [
  "accidente",
  "falla_mecanica",
  "congestion",
  "bloqueo",
  "seguridad",
  "clima",
  "otro",
] as const;

export const incidentSourceValues = ["conductor", "admin", "ia"] as const;

const optionalPhotoUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("data:image/") ||
      /^https?:\/\/.+/.test(val),
    { message: "Ingresa una URL o imagen válida" },
  )
  .optional()
  .or(z.literal(""));

export const ratingSchema = z.object({
  vehicleId: z.string().min(1, { message: "Selecciona un vehículo" }),
  driverId: z.string().min(1, { message: "Conductor requerido" }),
  stars: z
    .number()
    .int()
    .min(1, { message: "La calificación mínima es 1 estrella" })
    .max(5, { message: "La calificación máxima es 5 estrellas" }),
  comment: z
    .string()
    .trim()
    .max(500, { message: "El comentario no puede superar 500 caracteres" })
    .optional(),
});

export type RatingInput = z.infer<typeof ratingSchema>;

export const passengerReportSchema = z.object({
  vehicleId: z.string().min(1, { message: "Selecciona un vehículo" }),
  driverId: z.string().min(1, { message: "Conductor requerido" }),
  category: z.enum(reportCategoryValues, {
    message: "Selecciona una categoría válida",
  }),
  severity: z.enum(severityValues, {
    message: "Selecciona una gravedad válida",
  }),
  description: z
    .string()
    .trim()
    .min(10, { message: "Describe lo ocurrido con al menos 10 caracteres" })
    .max(1000, { message: "La descripción no puede superar 1000 caracteres" }),
  photoUrl: optionalPhotoUrlSchema,
});

export type PassengerReportInput = z.infer<typeof passengerReportSchema>;

export const lostItemSchema = z.object({
  vehicleId: z.string().min(1, { message: "Selecciona un vehículo" }),
  description: z
    .string()
    .trim()
    .min(8, { message: "Describe el objeto con al menos 8 caracteres" })
    .max(600, { message: "La descripción no puede superar 600 caracteres" }),
  photoUrl: optionalPhotoUrlSchema,
  contact: z
    .string()
    .trim()
    .min(6, { message: "Ingresa un teléfono o correo de contacto válido" })
    .max(120, { message: "El contacto no puede superar 120 caracteres" }),
});

export type LostItemInput = z.infer<typeof lostItemSchema>;

export const incidentSchema = z.object({
  vehicleId: z.string().optional(),
  driverId: z.string().optional(),
  routeId: z.string().optional(),
  type: z.enum(incidentTypeValues, {
    message: "Selecciona un tipo de incidente",
  }),
  description: z
    .string()
    .trim()
    .min(8, { message: "Describe el incidente con al menos 8 caracteres" })
    .max(800, { message: "La descripción no puede superar 800 caracteres" }),
  photoUrl: optionalPhotoUrlSchema,
  lat: z
    .number()
    .min(-18.5, { message: "Latitud fuera de la región Puno" })
    .max(-13.0, { message: "Latitud fuera de la región Puno" }),
  lng: z
    .number()
    .min(-71.5, { message: "Longitud fuera de la región Puno" })
    .max(-68.5, { message: "Longitud fuera de la región Puno" }),
  severity: z.enum(severityValues, {
    message: "Selecciona una gravedad válida",
  }),
  source: z.enum(incidentSourceValues).default("conductor"),
});

export type IncidentInput = z.infer<typeof incidentSchema>;
