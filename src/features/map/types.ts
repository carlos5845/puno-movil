import type { Incident, Route, TransportType } from "@/lib/types";

export type VehiclePosition = {
  vehicleId: string;
  routeId: string;
  lng: number;
  lat: number;
  bearing: number;
  /** Progreso normalizado a lo largo de la ruta (0..1) */
  progress: number;
  speedKmh: number;
  /** Metadatos opcionales para renderizado de ícono y etiqueta */
  transportType?: TransportType;
  code?: string;
};

export type SimulateVehiclesOptions = {
  /** Multiplicador de tiempo para demo (por defecto 8) */
  timeScale?: number;
  /** Incidentes activos para detener unidades ante bloqueos a <= 300 m */
  incidents?: Incident[];
  /** Intervalo de actualización en ms (por defecto 1000) */
  intervalMs?: number;
};

export type MapFocus =
  | { lng: number; lat: number; zoom?: number }
  | "routes";

export type RegionMapProps = {
  routes: Route[];
  vehicles?: VehiclePosition[];
  incidents?: Incident[];
  selectedRouteId?: string;
  highlightStopIds?: string[];
  focus?: MapFocus;
  showStops?: boolean;
  showHeatmap?: boolean;
  showRoadStatus?: boolean;
  onVehicleClick?: (vehicleId: string) => void;
  onStopClick?: (stopId: string) => void;
  onMapClick?: (lngLat: { lng: number; lat: number }) => void;
  className?: string;
};
