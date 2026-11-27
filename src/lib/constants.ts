import type {
  IncidentStatus,
  IncidentType,
  LostItemStatus,
  ReportCategory,
  ReportStatus,
  RoadStatus,
  Role,
  Severity,
  TransportType,
} from "./types";

export const APP_NAME = "PunoMóvil";
export const APP_TAGLINE =
  "Transporte público conectado, transparente y seguro para toda la región Puno";

export const ROLE_LABELS: Record<Role, string> = {
  pasajero: "Pasajero",
  conductor: "Conductor",
  admin: "Admin",
};

export const ROLE_ROUTES: Record<Role, string> = {
  pasajero: "/pasajero",
  conductor: "/conductor",
  admin: "/admin",
};

export const TRANSPORT_TYPE_LABELS: Record<TransportType, string> = {
  urbano: "Urbano",
  interurbano: "Interurbano",
  interprovincial: "Interprovincial",
  lacustre: "Lacustre",
};

export const REPORT_CATEGORY_LABELS: Record<ReportCategory, string> = {
  maltrato: "Maltrato al pasajero",
  conduccion_peligrosa: "Conducción peligrosa",
  cobro_indebido: "Cobro indebido",
  incumplimiento_ruta: "Incumplimiento de ruta",
  acoso: "Acoso",
  otro: "Otro",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  critica: "Crítica",
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  baja: "bg-sky-100 text-sky-800 border-sky-200",
  media: "bg-amber-100 text-amber-900 border-amber-200",
  alta: "bg-orange-100 text-orange-900 border-orange-200",
  critica: "bg-red-100 text-red-900 border-red-300",
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  pendiente: "Pendiente",
  en_atencion: "En atención",
  resuelto: "Resuelto",
  descartado: "Descartado",
};

export const LOST_ITEM_STATUS_LABELS: Record<LostItemStatus, string> = {
  pendiente: "Pendiente",
  encontrado: "Encontrado",
  en_coordinacion: "En coordinación",
  devuelto: "Devuelto",
};

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  accidente: "Accidente",
  falla_mecanica: "Falla mecánica",
  congestion: "Congestión",
  bloqueo: "Bloqueo / Paro",
  seguridad: "Seguridad",
  clima: "Clima adverso",
  otro: "Otro",
};

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  reportado: "Reportado",
  en_atencion: "En atención",
  resuelto: "Resuelto",
};

export const ROAD_STATUS_LABELS: Record<RoadStatus, string> = {
  libre: "Vía libre",
  riesgo: "Tránsito con precaución",
  bloqueada: "Vía bloqueada",
};

export type AnyStatus =
  | ReportStatus
  | LostItemStatus
  | IncidentStatus
  | RoadStatus;

export const STATUS_LABELS: Record<AnyStatus, string> = {
  ...REPORT_STATUS_LABELS,
  ...LOST_ITEM_STATUS_LABELS,
  ...INCIDENT_STATUS_LABELS,
  ...ROAD_STATUS_LABELS,
};

export const STATUS_COLORS: Record<AnyStatus, string> = {
  pendiente: "bg-amber-100 text-amber-900 border-amber-200",
  reportado: "bg-amber-100 text-amber-900 border-amber-200",
  en_atencion: "bg-cyan-100 text-cyan-900 border-cyan-200",
  en_coordinacion: "bg-cyan-100 text-cyan-900 border-cyan-200",
  encontrado: "bg-teal-100 text-teal-900 border-teal-200",
  resuelto: "bg-emerald-100 text-emerald-900 border-emerald-200",
  devuelto: "bg-emerald-100 text-emerald-900 border-emerald-200",
  descartado: "bg-slate-100 text-slate-700 border-slate-200",
  libre: "bg-emerald-100 text-emerald-900 border-emerald-200",
  riesgo: "bg-amber-100 text-amber-900 border-amber-200",
  bloqueada: "bg-red-100 text-red-900 border-red-300",
};

/** Coordenadas centrales de la región Puno para inicializar el mapa */
export const PUNO_REGION_CENTER = {
  lat: -15.8402,
  lng: -70.0219,
  zoom: 12,
} as const;
