import {
  distance as turfDistance,
  length as turfLength,
  lineString,
  nearestPointOnLine,
  point,
  pointToLineDistance,
} from "@turf/turf";
import type {
  Incident,
  RoadStatus,
  Route,
  Severity,
  Stop,
  TransportType,
} from "@/lib/types";
import type { VehiclePosition } from "./types";

export const BASE_SPEED_KMH: Record<TransportType, number> = {
  urbano: 18,
  interurbano: 50,
  interprovincial: 60,
  lacustre: 12,
};

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  baja: 0.25,
  media: 0.5,
  alta: 0.8,
  critica: 1.0,
};

export const SEVERITY_HEX: Record<Severity, string> = {
  baja: "#0284C7",
  media: "#D97706",
  alta: "#EA580C",
  critica: "#DC2626",
};

const ROAD_STATUS_RADIUS_METERS = 300;

/**
 * Calcula el semáforo vial de una ruta según los incidentes activos a <= 300 m.
 * - bloqueada: bloqueo o accidente no resuelto a <= 300 m
 * - riesgo: otro incidente no resuelto con gravedad media/alta/critica a <= 300 m
 * - libre: en otro caso
 */
export function computeRoadStatus(
  route: Route,
  incidents: Incident[],
): RoadStatus {
  if (route.path.length < 2 || incidents.length === 0) {
    return "libre";
  }

  const routeLine = lineString(route.path);
  let hasRisk = false;

  for (const incident of incidents) {
    if (incident.status === "resuelto") continue;

    const incPoint = point([incident.lng, incident.lat]);
    const distMeters = pointToLineDistance(incPoint, routeLine, {
      units: "meters",
    });

    if (distMeters > ROAD_STATUS_RADIUS_METERS) continue;

    if (incident.type === "bloqueo" || incident.type === "accidente") {
      return "bloqueada";
    }

    if (
      incident.severity === "media" ||
      incident.severity === "alta" ||
      incident.severity === "critica"
    ) {
      hasRisk = true;
    }
  }

  return hasRisk ? "riesgo" : "libre";
}

/**
 * Estima los minutos hasta un paradero usando la distancia sobre el recorrido
 * de la ruta y la velocidad del vehículo (o la velocidad base del tipo de transporte).
 */
export function estimateEtaMinutes(
  position: VehiclePosition,
  stop: Stop,
  route: Route,
): number {
  const speedKmh =
    position.speedKmh > 0 ? position.speedKmh : BASE_SPEED_KMH[route.type];

  if (route.path.length < 2) {
    const straightKm = turfDistance(
      point([position.lng, position.lat]),
      point([stop.lng, stop.lat]),
      { units: "kilometers" },
    );
    return Math.max(1, Math.round((straightKm / speedKmh) * 60));
  }

  const routeLine = lineString(route.path);
  const totalKm = turfLength(routeLine, { units: "kilometers" });
  const vehicleSnap = nearestPointOnLine(
    routeLine,
    point([position.lng, position.lat]),
    { units: "kilometers" },
  );
  const stopSnap = nearestPointOnLine(routeLine, point([stop.lng, stop.lat]), {
    units: "kilometers",
  });

  const vehicleLocKm = vehicleSnap.properties.location ?? 0;
  const stopLocKm = stopSnap.properties.location ?? 0;

  // Distancia directa sobre la ruta; si ya pasó el paradero, considera retorno
  let distanceKm = Math.abs(stopLocKm - vehicleLocKm);
  if (distanceKm < 0.05) {
    return 0;
  }
  if (totalKm > 0 && distanceKm > totalKm) {
    distanceKm = totalKm;
  }

  const minutes = (distanceKm / speedKmh) * 60;
  return Math.max(1, Math.round(minutes));
}

/** Calcula los límites geográficos [[minLng, minLat], [maxLng, maxLat]] de un conjunto de rutas. */
export function computeRoutesBounds(
  routes: Route[],
): [[number, number], [number, number]] | null {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  for (const route of routes) {
    for (const [lng, lat] of route.path) {
      if (lng < minLng) minLng = lng;
      if (lat < minLat) minLat = lat;
      if (lng > maxLng) maxLng = lng;
      if (lat > maxLat) maxLat = lat;
    }
  }

  if (!Number.isFinite(minLng) || !Number.isFinite(minLat)) {
    return null;
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}

/** Formatea una fecha ISO como tiempo relativo en español (ej. "hace 15 min"). */
export function formatTimeAgoEs(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) {
    return "hace un momento";
  }
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) {
    return `hace ${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `hace ${hours} h`;
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? "hace 1 día" : `hace ${days} días`;
}
