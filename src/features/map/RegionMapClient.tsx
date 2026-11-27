"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapLibreMap, {
  GeolocateControl,
  Layer,
  NavigationControl,
  Popup,
  ScaleControl,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type {
  GeoJSONSource,
  Map as MapLibreInstance,
  StyleSpecification,
} from "maplibre-gl";

type GeoPoint = {
  type: "Point";
  coordinates: [number, number];
};

type GeoLineString = {
  type: "LineString";
  coordinates: [number, number][];
};

type Feature<G, P> = {
  type: "Feature";
  geometry: G;
  properties: P;
};

type FeatureCollection<G, P> = {
  type: "FeatureCollection";
  features: Feature<G, P>[];
};
import {
  INCIDENT_TYPE_LABELS,
  PUNO_REGION_CENTER,
  SEVERITY_LABELS,
  TRANSPORT_TYPE_LABELS,
} from "@/lib/constants";
import type { Incident, Severity, TransportType } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  computeRoadStatus,
  computeRoutesBounds,
  formatTimeAgoEs,
  SEVERITY_HEX,
  SEVERITY_WEIGHT,
} from "./geo";
import type { RegionMapProps, VehiclePosition } from "./types";

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const OSM_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-raster-layer",
      type: "raster",
      source: "osm",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

type RouteFeatureProps = {
  id: string;
  code: string;
  name: string;
  color: string;
  dashed: boolean;
  selected: boolean;
  dimmed: boolean;
};

type StopFeatureProps = {
  id: string;
  routeId: string;
  routeCode: string;
  name: string;
  order: number;
  highlighted: boolean;
};

type VehicleFeatureProps = {
  vehicleId: string;
  routeId: string;
  bearing: number;
  speedKmh: number;
  icon: string;
  code: string;
  transportType: TransportType;
};

type IncidentFeatureProps = {
  id: string;
  type: Incident["type"];
  description: string;
  severity: Severity;
  color: string;
  weight: number;
  active: boolean;
  createdAt: string;
};

type ActivePopup =
  | {
      kind: "stop";
      lng: number;
      lat: number;
      name: string;
      order: number;
      routeCode: string;
    }
  | {
      kind: "incident";
      lng: number;
      lat: number;
      type: Incident["type"];
      severity: Severity;
      description: string;
      createdAt: string;
    }
  | {
      kind: "vehicle";
      lng: number;
      lat: number;
      vehicleId: string;
      code: string;
      speedKmh: number;
      transportType: TransportType;
    };

function iconForTransport(type: TransportType): string {
  if (type === "lacustre") return "vehicle-lancha";
  if (type === "interprovincial" || type === "interurbano") {
    return "vehicle-bus";
  }
  return "vehicle-combi";
}

function createVehicleCanvasIcon(
  fill: string,
  shape: "combi" | "bus" | "lancha",
): ImageData {
  const size = 40;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new ImageData(size, size);
  }

  ctx.clearRect(0, 0, size, size);

  // Sombra sutil
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;

  if (shape === "lancha") {
    // Casco puntiagudo apuntando al norte (0°)
    ctx.beginPath();
    ctx.moveTo(20, 4);
    ctx.lineTo(31, 18);
    ctx.lineTo(28, 34);
    ctx.lineTo(12, 34);
    ctx.lineTo(9, 18);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  } else {
    // Cuerpo de combi o bus con flecha frontal al norte
    const w = shape === "bus" ? 18 : 16;
    const h = shape === "bus" ? 26 : 22;
    const x = (size - w) / 2;
    const y = (size - h) / 2 + 2;
    const r = 5;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Puntero direccional hacia adelante (arriba)
    ctx.beginPath();
    ctx.moveTo(20, 3);
    ctx.lineTo(25, 10);
    ctx.lineTo(15, 10);
    ctx.closePath();
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
  }
  ctx.restore();

  // Parabrisas blanco interior
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(15, 13, 10, 4);

  return ctx.getImageData(0, 0, size, size);
}

function registerVehicleIcons(map: MapLibreInstance): void {
  const specs: { id: string; fill: string; shape: "combi" | "bus" | "lancha" }[] =
    [
      { id: "vehicle-combi", fill: "#0E7490", shape: "combi" },
      { id: "vehicle-bus", fill: "#1D4ED8", shape: "bus" },
      { id: "vehicle-lancha", fill: "#0891B2", shape: "lancha" },
    ];

  for (const spec of specs) {
    if (!map.hasImage(spec.id)) {
      map.addImage(spec.id, createVehicleCanvasIcon(spec.fill, spec.shape), {
        pixelRatio: 2,
      });
    }
  }
}

function buildVehiclesGeoJson(
  vehicles: VehiclePosition[],
  routeTypeById: Map<string, TransportType>,
): FeatureCollection<GeoPoint, VehicleFeatureProps> {
  const features: Feature<GeoPoint, VehicleFeatureProps>[] = vehicles.map((v) => {
    const tType =
      v.transportType ?? routeTypeById.get(v.routeId) ?? "urbano";
    return {
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [v.lng, v.lat],
      },
      properties: {
        vehicleId: v.vehicleId,
        routeId: v.routeId,
        bearing: v.bearing,
        speedKmh: v.speedKmh,
        icon: iconForTransport(tType),
        code: v.code ?? v.vehicleId,
        transportType: tType,
      },
    };
  });

  return { type: "FeatureCollection", features };
}

function lerpAngle(from: number, to: number, t: number): number {
  const diff = (((to - from + 540) % 360) - 180);
  return (from + diff * t + 360) % 360;
}

const EMPTY_VEHICLES_FC: FeatureCollection<GeoPoint, VehicleFeatureProps> = {
  type: "FeatureCollection",
  features: [],
};

export default function RegionMapClient({
  routes,
  vehicles = [],
  incidents = [],
  selectedRouteId,
  highlightStopIds = [],
  focus,
  showStops = true,
  showHeatmap = false,
  showRoadStatus = true,
  onVehicleClick,
  onStopClick,
  onMapClick,
  className,
}: RegionMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [useFallbackStyle, setUseFallbackStyle] = useState(false);
  const [popup, setPopup] = useState<ActivePopup | null>(null);
  const [cursor, setCursor] = useState<"grab" | "pointer">("grab");

  const prevVehiclesRef = useRef<Map<string, VehiclePosition>>(new Map());
  const animFrameRef = useRef<number | null>(null);

  const routeTypeById = useMemo(() => {
    const m = new Map<string, TransportType>();
    for (const r of routes) {
      m.set(r.id, r.type);
    }
    return m;
  }, [routes]);

  const highlightSet = useMemo(
    () => new Set(highlightStopIds),
    [highlightStopIds],
  );

  const routesGeoJson = useMemo<
    FeatureCollection<GeoLineString, RouteFeatureProps>
  >(() => {
    const hasSelection = Boolean(selectedRouteId);
    const features: Feature<GeoLineString, RouteFeatureProps>[] = routes
      .filter((r) => r.path.length >= 2)
      .map((route) => {
        const status = showRoadStatus
          ? computeRoadStatus(route, incidents)
          : "libre";

        let color = route.color;
        let dashed = route.type === "lacustre";

        if (showRoadStatus) {
          if (status === "bloqueada") {
            color = "#DC2626";
            dashed = true;
          } else if (status === "riesgo") {
            color = "#D97706";
          }
        }

        const selected = selectedRouteId === route.id;

        return {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: route.path,
          },
          properties: {
            id: route.id,
            code: route.code,
            name: route.name,
            color,
            dashed,
            selected,
            dimmed: hasSelection && !selected,
          },
        };
      });

    return { type: "FeatureCollection", features };
  }, [incidents, routes, selectedRouteId, showRoadStatus]);

  const stopsGeoJson = useMemo<FeatureCollection<GeoPoint, StopFeatureProps>>(
    () => {
      const features: Feature<GeoPoint, StopFeatureProps>[] = [];
      for (const route of routes) {
        if (selectedRouteId && route.id !== selectedRouteId) continue;
        for (const stop of route.stops) {
          features.push({
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [stop.lng, stop.lat],
            },
            properties: {
              id: stop.id,
              routeId: route.id,
              routeCode: route.code,
              name: stop.name,
              order: stop.order,
              highlighted: highlightSet.has(stop.id),
            },
          });
        }
      }
      return { type: "FeatureCollection", features };
    },
    [highlightSet, routes, selectedRouteId],
  );

  const incidentsGeoJson = useMemo<
    FeatureCollection<GeoPoint, IncidentFeatureProps>
  >(() => {
    const features: Feature<GeoPoint, IncidentFeatureProps>[] = incidents.map(
      (inc) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [inc.lng, inc.lat],
        },
        properties: {
          id: inc.id,
          type: inc.type,
          description: inc.description,
          severity: inc.severity,
          color: SEVERITY_HEX[inc.severity],
          weight: SEVERITY_WEIGHT[inc.severity],
          active: inc.status !== "resuelto",
          createdAt: inc.createdAt,
        },
      }),
    );
    return { type: "FeatureCollection", features };
  }, [incidents]);

  // Actualización imperativa de vehículos con setData + interpolación suave en rAF
  useEffect(() => {
    if (!mapLoaded) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    const source = map.getSource("vehicles-source") as
      | GeoJSONSource
      | undefined;
    if (!source) return;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    const prevMap = prevVehiclesRef.current;
    if (prevMap.size === 0 || vehicles.length === 0) {
      source.setData(buildVehiclesGeoJson(vehicles, routeTypeById));
      prevVehiclesRef.current = new Map(vehicles.map((v) => [v.vehicleId, v]));
      return;
    }

    const startTime = performance.now();
    const durationMs = 850;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const interpolated: VehiclePosition[] = vehicles.map((target) => {
        const prev = prevMap.get(target.vehicleId);
        if (!prev) return target;
        return {
          ...target,
          lng: prev.lng + (target.lng - prev.lng) * t,
          lat: prev.lat + (target.lat - prev.lat) * t,
          bearing: lerpAngle(prev.bearing, target.bearing, t),
        };
      });

      const liveSource = map.getSource("vehicles-source") as
        | GeoJSONSource
        | undefined;
      if (liveSource) {
        liveSource.setData(buildVehiclesGeoJson(interpolated, routeTypeById));
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        prevVehiclesRef.current = new Map(
          vehicles.map((v) => [v.vehicleId, v]),
        );
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [mapLoaded, routeTypeById, vehicles]);

  // Pulso visual de incidentes activos
  useEffect(() => {
    if (!mapLoaded) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    let rafId = 0;
    const start = performance.now();

    const animatePulse = (now: number) => {
      const phase = ((now - start) % 1600) / 1600; // 0..1
      if (map.getLayer("incidents-pulse-layer")) {
        map.setPaintProperty(
          "incidents-pulse-layer",
          "circle-radius",
          11 + phase * 18,
        );
        map.setPaintProperty(
          "incidents-pulse-layer",
          "circle-opacity",
          Math.max(0, 0.65 * (1 - phase)),
        );
      }
      rafId = requestAnimationFrame(animatePulse);
    };

    rafId = requestAnimationFrame(animatePulse);
    return () => cancelAnimationFrame(rafId);
  }, [mapLoaded]);

  // Enfoque dinámico (fitBounds a rutas o flyTo a coordenada)
  useEffect(() => {
    if (!mapLoaded || !focus) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    if (focus === "routes") {
      const targetRoutes = selectedRouteId
        ? routes.filter((r) => r.id === selectedRouteId)
        : routes;
      const bounds = computeRoutesBounds(
        targetRoutes.length > 0 ? targetRoutes : routes,
      );
      if (bounds) {
        map.fitBounds(bounds, {
          padding: 48,
          duration: 700,
          maxZoom: 14,
        });
      }
      return;
    }

    map.flyTo({
      center: [focus.lng, focus.lat],
      zoom: focus.zoom ?? 13,
      duration: 700,
    });
  }, [focus, mapLoaded, routes, selectedRouteId]);

  const handleLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    registerVehicleIcons(map);
    setMapLoaded(true);

    const source = map.getSource("vehicles-source") as
      | GeoJSONSource
      | undefined;
    if (source && vehicles.length > 0) {
      source.setData(buildVehiclesGeoJson(vehicles, routeTypeById));
    }
  }, [routeTypeById, vehicles]);

  const handleMapError = useCallback(() => {
    if (!mapLoaded && !useFallbackStyle) {
      setUseFallbackStyle(true);
    }
  }, [mapLoaded, useFallbackStyle]);

  const handleClick = useCallback(
    (event: MapLayerMouseEvent) => {
      const features = event.features ?? [];

      const vehicleHit = features.find((f) => f.layer.id === "vehicles-layer");
      if (vehicleHit && vehicleHit.properties) {
        const props = vehicleHit.properties as unknown as VehicleFeatureProps;
        const [lng, lat] = (vehicleHit.geometry as GeoPoint).coordinates;
        setPopup({
          kind: "vehicle",
          lng,
          lat,
          vehicleId: props.vehicleId,
          code: props.code,
          speedKmh: Number(props.speedKmh),
          transportType: props.transportType,
        });
        onVehicleClick?.(props.vehicleId);
        return;
      }

      const incidentHit = features.find(
        (f) => f.layer.id === "incidents-layer",
      );
      if (incidentHit && incidentHit.properties) {
        const props = incidentHit.properties as unknown as IncidentFeatureProps;
        const [lng, lat] = (incidentHit.geometry as GeoPoint).coordinates;
        setPopup({
          kind: "incident",
          lng,
          lat,
          type: props.type,
          severity: props.severity,
          description: props.description,
          createdAt: props.createdAt,
        });
        return;
      }

      const stopHit = features.find((f) => f.layer.id === "stops-layer");
      if (stopHit && stopHit.properties) {
        const props = stopHit.properties as unknown as StopFeatureProps;
        const [lng, lat] = (stopHit.geometry as GeoPoint).coordinates;
        setPopup({
          kind: "stop",
          lng,
          lat,
          name: props.name,
          order: Number(props.order),
          routeCode: props.routeCode,
        });
        onStopClick?.(props.id);
        return;
      }

      setPopup(null);
      onMapClick?.({ lng: event.lngLat.lng, lat: event.lngLat.lat });
    },
    [onMapClick, onStopClick, onVehicleClick],
  );

  const interactiveLayerIds = useMemo(() => {
    const ids = ["vehicles-layer", "incidents-layer"];
    if (showStops) ids.push("stops-layer");
    return ids;
  }, [showStops]);

  const initialViewState = useMemo(() => {
    if (focus && focus !== "routes") {
      return {
        longitude: focus.lng,
        latitude: focus.lat,
        zoom: focus.zoom ?? 13.5,
      };
    }
    return {
      longitude: PUNO_REGION_CENTER.lng,
      latitude: PUNO_REGION_CENTER.lat,
      zoom: 9.5,
    };
  }, [focus]);

  return (
    <div
      className={cn(
        "relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-muted",
        className,
      )}
    >
      <MapLibreMap
        key={useFallbackStyle ? "osm-fallback" : "openfreemap"}
        ref={mapRef}
        mapStyle={useFallbackStyle ? OSM_FALLBACK_STYLE : OPENFREEMAP_STYLE}
        initialViewState={initialViewState}
        minZoom={6}
        maxZoom={18}
        pitchWithRotate={false}
        dragRotate={false}
        cursor={cursor}
        interactiveLayerIds={interactiveLayerIds}
        onLoad={handleLoad}
        onError={handleMapError}
        onClick={handleClick}
        onMouseEnter={() => setCursor("pointer")}
        onMouseLeave={() => setCursor("grab")}
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        <GeolocateControl
          position="top-right"
          trackUserLocation={false}
          showAccuracyCircle={false}
        />
        <ScaleControl position="bottom-left" unit="metric" />

        {/* Rutas con borde blanco (casing), trazado de color y etiqueta de línea */}
        <Source id="routes-source" type="geojson" data={routesGeoJson}>
          <Layer
            id="routes-casing-layer"
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{
              "line-color": "#FFFFFF",
              "line-width": [
                "case",
                ["boolean", ["get", "selected"], false],
                11,
                8,
              ],
              "line-opacity": [
                "case",
                ["boolean", ["get", "dimmed"], false],
                0.25,
                0.9,
              ],
            }}
          />
          <Layer
            id="routes-solid-layer"
            type="line"
            filter={["==", ["get", "dashed"], false]}
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{
              "line-color": ["get", "color"],
              "line-width": [
                "case",
                ["boolean", ["get", "selected"], false],
                7.5,
                5,
              ],
              "line-opacity": [
                "case",
                ["boolean", ["get", "dimmed"], false],
                0.35,
                0.95,
              ],
            }}
          />
          <Layer
            id="routes-dashed-layer"
            type="line"
            filter={["==", ["get", "dashed"], true]}
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{
              "line-color": ["get", "color"],
              "line-width": [
                "case",
                ["boolean", ["get", "selected"], false],
                7.5,
                5,
              ],
              "line-dasharray": [2.2, 1.8],
              "line-opacity": [
                "case",
                ["boolean", ["get", "dimmed"], false],
                0.35,
                0.98,
              ],
            }}
          />
          {!useFallbackStyle ? (
            <Layer
              id="routes-label-layer"
              type="symbol"
              layout={{
                "symbol-placement": "line",
                "text-field": ["get", "code"],
                "text-size": 12,
                "symbol-spacing": 180,
              }}
              paint={{
                "text-color": ["get", "color"],
                "text-halo-color": "#FFFFFF",
                "text-halo-width": 2,
              }}
            />
          ) : null}
        </Source>

        {/* Paraderos */}
        {showStops ? (
          <Source id="stops-source" type="geojson" data={stopsGeoJson}>
            <Layer
              id="stops-layer"
              type="circle"
              paint={{
                "circle-radius": [
                  "case",
                  ["boolean", ["get", "highlighted"], false],
                  7.5,
                  4.5,
                ],
                "circle-color": [
                  "case",
                  ["boolean", ["get", "highlighted"], false],
                  "#F59E0B",
                  "#FFFFFF",
                ],
                "circle-stroke-width": 2,
                "circle-stroke-color": "#0E7490",
              }}
            />
          </Source>
        ) : null}

        {/* Incidentes y Mapa de calor */}
        <Source id="incidents-source" type="geojson" data={incidentsGeoJson}>
          {showHeatmap ? (
            <Layer
              id="incidents-heatmap-layer"
              type="heatmap"
              paint={{
                "heatmap-weight": ["get", "weight"],
                "heatmap-intensity": [
                  "interpolate",
                  ["linear"],
                  ["zoom"],
                  7,
                  1,
                  14,
                  2.5,
                ],
                "heatmap-radius": [
                  "interpolate",
                  ["linear"],
                  ["zoom"],
                  7,
                  20,
                  14,
                  40,
                ],
                "heatmap-opacity": 0.78,
                "heatmap-color": [
                  "interpolate",
                  ["linear"],
                  ["heatmap-density"],
                  0,
                  "rgba(14, 116, 144, 0)",
                  0.25,
                  "rgba(14, 165, 233, 0.55)",
                  0.5,
                  "rgba(245, 158, 11, 0.75)",
                  0.75,
                  "rgba(234, 88, 12, 0.85)",
                  1,
                  "rgba(220, 38, 38, 0.95)",
                ],
              }}
            />
          ) : null}

          <Layer
            id="incidents-pulse-layer"
            type="circle"
            filter={["==", ["get", "active"], true]}
            paint={{
              "circle-radius": 12,
              "circle-color": ["get", "color"],
              "circle-opacity": 0.35,
            }}
          />
          <Layer
            id="incidents-layer"
            type="circle"
            paint={{
              "circle-radius": [
                "case",
                ["boolean", ["get", "active"], true],
                10,
                6,
              ],
              "circle-color": ["get", "color"],
              "circle-opacity": [
                "case",
                ["boolean", ["get", "active"], true],
                1,
                0.5,
              ],
              "circle-stroke-width": 3,
              "circle-stroke-color": "#FFFFFF",
            }}
          />
        </Source>

        {/* Vehículos simulados (actualizados vía setData con interpolación rAF) */}
        <Source id="vehicles-source" type="geojson" data={EMPTY_VEHICLES_FC}>
          <Layer
            id="vehicles-halo-layer"
            type="circle"
            paint={{
              "circle-radius": 13,
              "circle-color": "#0E7490",
              "circle-opacity": 0.22,
              "circle-stroke-width": 1.5,
              "circle-stroke-color": "#0E7490",
              "circle-stroke-opacity": 0.55,
            }}
          />
          <Layer
            id="vehicles-layer"
            type="symbol"
            layout={{
              "icon-image": ["get", "icon"],
              "icon-size": 1.05,
              "icon-rotate": ["get", "bearing"],
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
              "icon-ignore-placement": true,
            }}
          />
          {!useFallbackStyle ? (
            <Layer
              id="vehicles-label-layer"
              type="symbol"
              layout={{
                "text-field": ["get", "code"],
                "text-size": 10,
                "text-offset": [0, 1.8],
                "text-anchor": "top",
                "text-allow-overlap": false,
              }}
              paint={{
                "text-color": "#0F172A",
                "text-halo-color": "#FFFFFF",
                "text-halo-width": 1.8,
              }}
            />
          ) : null}
        </Source>

        {/* Popups */}
        {popup ? (
          <Popup
            longitude={popup.lng}
            latitude={popup.lat}
            anchor="bottom"
            offset={12}
            closeOnClick={false}
            onClose={() => setPopup(null)}
          >
            {popup.kind === "stop" ? (
              <div className="space-y-0.5 text-xs text-slate-900">
                <p className="font-semibold">{popup.name}</p>
                <p className="text-slate-600">
                  Paradero #{popup.order} · Ruta {popup.routeCode}
                </p>
              </div>
            ) : popup.kind === "incident" ? (
              <div className="max-w-[240px] space-y-1 text-xs text-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {INCIDENT_TYPE_LABELS[popup.type]}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                    {SEVERITY_LABELS[popup.severity]}
                  </span>
                </div>
                <p className="text-slate-700">{popup.description}</p>
                <p className="text-[11px] text-slate-500">
                  {formatTimeAgoEs(popup.createdAt)}
                </p>
              </div>
            ) : (
              <div className="space-y-0.5 text-xs text-slate-900">
                <p className="font-semibold">Unidad {popup.code}</p>
                <p className="text-slate-600">
                  {TRANSPORT_TYPE_LABELS[popup.transportType]} ·{" "}
                  {popup.speedKmh > 0
                    ? `${popup.speedKmh} km/h`
                    : "Detenida (bloqueo)"}
                </p>
              </div>
            )}
          </Popup>
        ) : null}
      </MapLibreMap>

      {useFallbackStyle ? (
        <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-background/90 px-2 py-0.5 text-[10px] text-muted-foreground shadow-xs">
          Mapa base: OpenStreetMap (respaldo)
        </div>
      ) : null}
    </div>
  );
}
