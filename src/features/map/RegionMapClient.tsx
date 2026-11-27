"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type {
  GeoJSONSource,
  Map as MapLibreInstance,
  MapGeoJSONFeature,
  MapMouseEvent,
  Popup as MapLibrePopup,
  StyleSpecification,
} from "maplibre-gl";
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

if (typeof window !== "undefined") {
  maplibregl.setWorkerUrl("/maplibre-gl-csp-worker.js");
}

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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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
  const size = 44;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new ImageData(size, size);

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.4)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;

  if (shape === "lancha") {
    ctx.beginPath();
    ctx.moveTo(22, 4);
    ctx.lineTo(34, 19);
    ctx.lineTo(31, 37);
    ctx.lineTo(13, 37);
    ctx.lineTo(10, 19);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  } else {
    const w = shape === "bus" ? 20 : 18;
    const h = shape === "bus" ? 28 : 24;
    const x = (size - w) / 2;
    const y = (size - h) / 2 + 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(22, 3);
    ctx.lineTo(28, 11);
    ctx.lineTo(16, 11);
    ctx.closePath();
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillRect(16, 14, 12, 4);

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
  return {
    type: "FeatureCollection",
    features: vehicles.map((v) => {
      const tType = v.transportType ?? routeTypeById.get(v.routeId) ?? "urbano";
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
    }),
  };
}

function lerpAngle(from: number, to: number, t: number): number {
  const diff = (((to - from + 540) % 360) - 180);
  return (from + diff * t + 360) % 360;
}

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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreInstance | null>(null);
  const popupRef = useRef<MapLibrePopup | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [useFallbackStyle, setUseFallbackStyle] = useState(false);

  const prevVehiclesRef = useRef<Map<string, VehiclePosition>>(new Map());
  const animFrameRef = useRef<number | null>(null);

  // Refs de callbacks para evitar recrear el mapa si cambian los handlers
  const callbacksRef = useRef({ onVehicleClick, onStopClick, onMapClick });
  useEffect(() => {
    callbacksRef.current = { onVehicleClick, onStopClick, onMapClick };
  }, [onMapClick, onStopClick, onVehicleClick]);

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
    return {
      type: "FeatureCollection",
      features: routes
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
        }),
    };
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
    return {
      type: "FeatureCollection",
      features: incidents.map((inc) => ({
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
      })),
    };
  }, [incidents]);

  const latestDataRef = useRef({
    routesGeoJson,
    stopsGeoJson,
    incidentsGeoJson,
    vehicles,
    routeTypeById,
    showStops,
    showHeatmap,
    focus,
    routes,
    selectedRouteId,
  });

  useEffect(() => {
    latestDataRef.current = {
      routesGeoJson,
      stopsGeoJson,
      incidentsGeoJson,
      vehicles,
      routeTypeById,
      showStops,
      showHeatmap,
      focus,
      routes,
      selectedRouteId,
    };
  }, [
    focus,
    incidentsGeoJson,
    routeTypeById,
    routes,
    routesGeoJson,
    selectedRouteId,
    showHeatmap,
    showStops,
    stopsGeoJson,
    vehicles,
  ]);

  // Inicialización nativa de MapLibre GL JS (sin react-map-gl Source/Layer)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialFocus = latestDataRef.current.focus;
    const initialCenter: [number, number] =
      initialFocus && initialFocus !== "routes"
        ? [initialFocus.lng, initialFocus.lat]
        : [PUNO_REGION_CENTER.lng, PUNO_REGION_CENTER.lat];
    const initialZoom =
      initialFocus && initialFocus !== "routes"
        ? (initialFocus.zoom ?? 13.5)
        : 12;

    const map = new maplibregl.Map({
      container,
      style: useFallbackStyle ? OSM_FALLBACK_STYLE : OPENFREEMAP_STYLE,
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 6,
      maxZoom: 18,
      pitchWithRotate: false,
      dragRotate: false,
    });

    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );
    map.addControl(
      new maplibregl.GeolocateControl({
        trackUserLocation: false,
        showAccuracyCircle: false,
      }),
      "top-right",
    );
    map.addControl(
      new maplibregl.ScaleControl({ unit: "metric" }),
      "bottom-left",
    );

    let loadedOnce = false;

    const setupLayers = () => {
      loadedOnce = true;
      registerVehicleIcons(map);
      const snapshot = latestDataRef.current;

      // 1. Rutas
      if (!map.getSource("routes-source")) {
        map.addSource("routes-source", {
          type: "geojson",
          data: snapshot.routesGeoJson,
        });
      }
      if (!map.getLayer("routes-casing-layer")) {
        map.addLayer({
          id: "routes-casing-layer",
          type: "line",
          source: "routes-source",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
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
              0.92,
            ],
          },
        });
      }
      if (!map.getLayer("routes-solid-layer")) {
        map.addLayer({
          id: "routes-solid-layer",
          type: "line",
          source: "routes-source",
          filter: ["==", ["get", "dashed"], false],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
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
              0.96,
            ],
          },
        });
      }
      if (!map.getLayer("routes-dashed-layer")) {
        map.addLayer({
          id: "routes-dashed-layer",
          type: "line",
          source: "routes-source",
          filter: ["==", ["get", "dashed"], true],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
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
          },
        });
      }

      // 2. Paraderos
      if (!map.getSource("stops-source")) {
        map.addSource("stops-source", {
          type: "geojson",
          data: snapshot.stopsGeoJson,
        });
      }
      if (!map.getLayer("stops-layer")) {
        map.addLayer({
          id: "stops-layer",
          type: "circle",
          source: "stops-source",
          layout: {
            visibility: snapshot.showStops ? "visible" : "none",
          },
          paint: {
            "circle-radius": [
              "case",
              ["boolean", ["get", "highlighted"], false],
              8,
              5,
            ],
            "circle-color": [
              "case",
              ["boolean", ["get", "highlighted"], false],
              "#F59E0B",
              "#FFFFFF",
            ],
            "circle-stroke-width": 2.5,
            "circle-stroke-color": "#0E7490",
          },
        });
      }

      // 3. Incidentes + Heatmap
      if (!map.getSource("incidents-source")) {
        map.addSource("incidents-source", {
          type: "geojson",
          data: snapshot.incidentsGeoJson,
        });
      }
      if (!map.getLayer("incidents-heatmap-layer")) {
        map.addLayer({
          id: "incidents-heatmap-layer",
          type: "heatmap",
          source: "incidents-source",
          layout: {
            visibility: snapshot.showHeatmap ? "visible" : "none",
          },
          paint: {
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
              22,
              14,
              42,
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
          },
        });
      }
      if (!map.getLayer("incidents-pulse-layer")) {
        map.addLayer({
          id: "incidents-pulse-layer",
          type: "circle",
          source: "incidents-source",
          filter: ["==", ["get", "active"], true],
          paint: {
            "circle-radius": 14,
            "circle-color": ["get", "color"],
            "circle-opacity": 0.4,
          },
        });
      }
      if (!map.getLayer("incidents-layer")) {
        map.addLayer({
          id: "incidents-layer",
          type: "circle",
          source: "incidents-source",
          paint: {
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
          },
        });
      }

      // 4. Vehículos simulados
      const initialVehiclesFc = buildVehiclesGeoJson(
        snapshot.vehicles,
        snapshot.routeTypeById,
      );
      if (!map.getSource("vehicles-source")) {
        map.addSource("vehicles-source", {
          type: "geojson",
          data: initialVehiclesFc,
        });
      }
      if (!map.getLayer("vehicles-halo-layer")) {
        map.addLayer({
          id: "vehicles-halo-layer",
          type: "circle",
          source: "vehicles-source",
          paint: {
            "circle-radius": 13,
            "circle-color": "#0E7490",
            "circle-opacity": 0.25,
            "circle-stroke-width": 1.8,
            "circle-stroke-color": "#0E7490",
            "circle-stroke-opacity": 0.65,
          },
        });
      }
      if (!map.getLayer("vehicles-layer")) {
        map.addLayer({
          id: "vehicles-layer",
          type: "symbol",
          source: "vehicles-source",
          layout: {
            "icon-image": ["get", "icon"],
            "icon-size": 1.05,
            "icon-rotate": ["get", "bearing"],
            "icon-rotation-alignment": "map",
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
          },
        });
      }

      prevVehiclesRef.current = new Map(
        snapshot.vehicles.map((v) => [v.vehicleId, v]),
      );
      setMapReady(true);
    };

    map.on("style.load", setupLayers);
    map.on("load", setupLayers);
    if (map.isStyleLoaded()) {
      setupLayers();
    }

    map.on("error", () => {
      if (!loadedOnce && !useFallbackStyle) {
        setUseFallbackStyle(true);
      }
    });

    const interactiveLayers = [
      "vehicles-layer",
      "vehicles-halo-layer",
      "incidents-layer",
      "stops-layer",
    ];

    map.on("mousemove", (e: MapMouseEvent) => {
      const existing = interactiveLayers.filter((id) => map.getLayer(id));
      if (existing.length === 0) return;
      const hits = map.queryRenderedFeatures(e.point, { layers: existing });
      map.getCanvas().style.cursor = hits.length > 0 ? "pointer" : "grab";
    });

    map.on("click", (e: MapMouseEvent) => {
      const existing = interactiveLayers.filter((id) => map.getLayer(id));
      const hits =
        existing.length > 0
          ? map.queryRenderedFeatures(e.point, { layers: existing })
          : [];

      popupRef.current?.remove();
      popupRef.current = null;

      const vehicleHit = hits.find(
        (f: MapGeoJSONFeature) =>
          f.layer.id === "vehicles-layer" ||
          f.layer.id === "vehicles-halo-layer",
      );
      if (vehicleHit && vehicleHit.properties) {
        const props = vehicleHit.properties as unknown as VehicleFeatureProps;
        const [lng, lat] = (vehicleHit.geometry as GeoPoint).coordinates;
        const speedText =
          Number(props.speedKmh) > 0
            ? `${Number(props.speedKmh)} km/h`
            : "Detenida (bloqueo)";
        const html = `<div style="font-size:12px;color:#0f172a"><strong>Unidad ${escapeHtml(props.code)}</strong><div style="color:#475569">${escapeHtml(TRANSPORT_TYPE_LABELS[props.transportType] ?? "Urbano")} · ${escapeHtml(speedText)}</div></div>`;
        popupRef.current = new maplibregl.Popup({ offset: 14 })
          .setLngLat([lng, lat])
          .setHTML(html)
          .addTo(map);
        callbacksRef.current.onVehicleClick?.(props.vehicleId);
        return;
      }

      const incidentHit = hits.find(
        (f: MapGeoJSONFeature) => f.layer.id === "incidents-layer",
      );
      if (incidentHit && incidentHit.properties) {
        const props = incidentHit.properties as unknown as IncidentFeatureProps;
        const [lng, lat] = (incidentHit.geometry as GeoPoint).coordinates;
        const html = `<div style="max-width:240px;font-size:12px;color:#0f172a"><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px"><strong>${escapeHtml(INCIDENT_TYPE_LABELS[props.type] ?? props.type)}</strong><span style="background:#f1f5f9;padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;text-transform:uppercase">${escapeHtml(SEVERITY_LABELS[props.severity] ?? props.severity)}</span></div><p style="margin:0 0 4px;color:#334155">${escapeHtml(props.description)}</p><span style="font-size:11px;color:#64748b">${escapeHtml(formatTimeAgoEs(props.createdAt))}</span></div>`;
        popupRef.current = new maplibregl.Popup({ offset: 14 })
          .setLngLat([lng, lat])
          .setHTML(html)
          .addTo(map);
        return;
      }

      const stopHit = hits.find(
        (f: MapGeoJSONFeature) => f.layer.id === "stops-layer",
      );
      if (stopHit && stopHit.properties) {
        const props = stopHit.properties as unknown as StopFeatureProps;
        const [lng, lat] = (stopHit.geometry as GeoPoint).coordinates;
        const html = `<div style="font-size:12px;color:#0f172a"><strong>${escapeHtml(props.name)}</strong><div style="color:#475569">Paradero #${Number(props.order)} · Ruta ${escapeHtml(props.routeCode)}</div></div>`;
        popupRef.current = new maplibregl.Popup({ offset: 12 })
          .setLngLat([lng, lat])
          .setHTML(html)
          .addTo(map);
        callbacksRef.current.onStopClick?.(props.id);
        return;
      }

      callbacksRef.current.onMapClick?.({ lng: e.lngLat.lng, lat: e.lngLat.lat });
    });

    return () => {
      setMapReady(false);
      popupRef.current?.remove();
      popupRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [useFallbackStyle]);

  // Sincronización de rutas
  useEffect(() => {
    if (!mapReady) return;
    const source = mapRef.current?.getSource("routes-source") as
      | GeoJSONSource
      | undefined;
    source?.setData(routesGeoJson);
  }, [mapReady, routesGeoJson]);

  // Sincronización de paraderos y visibilidad
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("stops-source") as GeoJSONSource | undefined;
    source?.setData(stopsGeoJson);
    if (map.getLayer("stops-layer")) {
      map.setLayoutProperty(
        "stops-layer",
        "visibility",
        showStops ? "visible" : "none",
      );
    }
  }, [mapReady, showStops, stopsGeoJson]);

  // Sincronización de incidentes y heatmap
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("incidents-source") as
      | GeoJSONSource
      | undefined;
    source?.setData(incidentsGeoJson);
    if (map.getLayer("incidents-heatmap-layer")) {
      map.setLayoutProperty(
        "incidents-heatmap-layer",
        "visibility",
        showHeatmap ? "visible" : "none",
      );
    }
  }, [incidentsGeoJson, mapReady, showHeatmap]);

  // Actualización imperativa de vehículos con setData + interpolación suave en rAF
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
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

      const liveSource = mapRef.current?.getSource("vehicles-source") as
        | GeoJSONSource
        | undefined;
      liveSource?.setData(buildVehiclesGeoJson(interpolated, routeTypeById));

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
  }, [mapReady, routeTypeById, vehicles]);

  // Pulso visual de incidentes activos
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;

    let rafId = 0;
    const start = performance.now();

    const animatePulse = (now: number) => {
      const phase = ((now - start) % 1600) / 1600;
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
  }, [mapReady]);

  // Enfoque dinámico (fitBounds a rutas o flyTo a coordenada)
  useEffect(() => {
    if (!mapReady || !focus) return;
    const map = mapRef.current;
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
          duration: 650,
          maxZoom: 14,
        });
      }
      return;
    }

    map.flyTo({
      center: [focus.lng, focus.lat],
      zoom: focus.zoom ?? 13.5,
      duration: 650,
    });
  }, [focus, mapReady, routes, selectedRouteId]);

  return (
    <div
      className={cn(
        "relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-muted",
        className,
      )}
    >
      <div ref={containerRef} className="h-full w-full" />

      {useFallbackStyle ? (
        <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-background/90 px-2 py-0.5 text-[10px] text-muted-foreground shadow-xs">
          Mapa base: OpenStreetMap (respaldo)
        </div>
      ) : null}
    </div>
  );
}
