"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  along,
  bearing as turfBearing,
  distance as turfDistance,
  length as turfLength,
  lineString,
  point,
} from "@turf/turf";
import type { Incident, Route, Vehicle } from "@/lib/types";
import { BASE_SPEED_KMH } from "./geo";
import type { SimulateVehiclesOptions, VehiclePosition } from "./types";

type RouteGeometry = {
  route: Route;
  line: ReturnType<typeof lineString>;
  lengthKm: number;
};

type VehicleSimState = {
  vehicle: Vehicle;
  progress: number; // 0..1
  direction: 1 | -1;
  speedFactor: number; // 0.8..1.2
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function deterministicUnit(seed: string): number {
  return (hashString(seed) % 10_000) / 10_000;
}

function normalizeBearing(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

function hasBlockingIncidentAhead(
  lng: number,
  lat: number,
  headingDeg: number,
  incidents: Incident[],
): boolean {
  const currentPt = point([lng, lat]);

  for (const incident of incidents) {
    if (incident.status === "resuelto" || incident.type !== "bloqueo") {
      continue;
    }

    const incPt = point([incident.lng, incident.lat]);
    const distMeters = turfDistance(currentPt, incPt, { units: "meters" });
    if (distMeters > 300) continue;

    // Si está a menos de 60 m siempre se detiene; si está entre 60 y 300 m verifica que esté por delante (±75°)
    if (distMeters <= 60) return true;

    const toIncBearing = normalizeBearing(turfBearing(currentPt, incPt));
    const delta = Math.abs(((toIncBearing - headingDeg + 540) % 360) - 180);
    if (delta <= 75) {
      return true;
    }
  }

  return false;
}

function computePosition(
  state: VehicleSimState,
  geom: RouteGeometry,
  blocked: boolean,
): VehiclePosition {
  const clampedProgress = Math.max(0, Math.min(1, state.progress));
  const distKm = clampedProgress * geom.lengthKm;
  const currentPt = along(geom.line, distKm, { units: "kilometers" });
  const [lng, lat] = currentPt.geometry.coordinates;

  const lookAheadKm = Math.max(
    0,
    Math.min(geom.lengthKm, distKm + state.direction * 0.05),
  );
  const nextPt = along(geom.line, lookAheadKm, { units: "kilometers" });
  const rawBearing =
    lookAheadKm !== distKm
      ? turfBearing(currentPt, nextPt)
      : state.direction === 1
        ? 0
        : 180;

  const baseSpeed = BASE_SPEED_KMH[geom.route.type];
  const speedKmh = blocked
    ? 0
    : Number((baseSpeed * state.speedFactor).toFixed(1));

  return {
    vehicleId: state.vehicle.id,
    routeId: state.vehicle.routeId,
    lng,
    lat,
    bearing: normalizeBearing(rawBearing),
    progress: clampedProgress,
    speedKmh,
    transportType: geom.route.type,
    code: state.vehicle.code,
  };
}

/**
 * Simula el movimiento continuo de vehículos a lo largo del `path` de sus rutas,
 * actualizando cada 1 segundo (configurable) con ida y vuelta y detención por bloqueos.
 */
export function useSimulatedVehicles(
  routes: Route[],
  vehicles: Vehicle[],
  options?: SimulateVehiclesOptions,
): VehiclePosition[] {
  const timeScale = options?.timeScale ?? 8;
  const intervalMs = options?.intervalMs ?? 1000;
  const incidentsRef = useRef<Incident[]>(options?.incidents ?? []);

  useEffect(() => {
    incidentsRef.current = options?.incidents ?? [];
  }, [options?.incidents]);

  const routeMap = useMemo(() => {
    const map = new Map<string, RouteGeometry>();
    for (const route of routes) {
      if (route.path.length < 2) continue;
      const line = lineString(route.path);
      const lengthKm = Math.max(0.05, turfLength(line, { units: "kilometers" }));
      map.set(route.id, { route, line, lengthKm });
    }
    return map;
  }, [routes]);

  const initialStates = useMemo<VehicleSimState[]>(() => {
    return vehicles.map((vehicle) => {
      const u = deterministicUnit(vehicle.id);
      const dirSeed = hashString(`${vehicle.id}-dir`) % 2;
      const speedJitter = 0.8 + deterministicUnit(`${vehicle.id}-spd`) * 0.4;
      return {
        vehicle,
        progress: 0.05 + u * 0.9,
        direction: dirSeed === 0 ? 1 : -1,
        speedFactor: speedJitter,
      };
    });
  }, [vehicles]);

  const simRef = useRef<VehicleSimState[]>(initialStates);

  const [positions, setPositions] = useState<VehiclePosition[]>(() =>
    initialStates.flatMap((state) => {
      const geom = routeMap.get(state.vehicle.routeId);
      if (!geom) return [];
      return [computePosition(state, geom, false)];
    }),
  );

  useEffect(() => {
    simRef.current = initialStates.map((s) => ({ ...s }));
    setPositions(
      simRef.current.flatMap((state) => {
        const geom = routeMap.get(state.vehicle.routeId);
        if (!geom) return [];
        return [computePosition(state, geom, false)];
      }),
    );
  }, [initialStates, routeMap]);

  useEffect(() => {
    if (simRef.current.length === 0 || routeMap.size === 0) return;

    const timer = window.setInterval(() => {
      const activeIncidents = incidentsRef.current;
      const dtHours = (intervalMs / 1000 / 3600) * timeScale;

      const nextPositions: VehiclePosition[] = [];

      for (const state of simRef.current) {
        const geom = routeMap.get(state.vehicle.routeId);
        if (!geom) continue;

        // Pequeña variación aleatoria ±20% respecto a la velocidad base
        const randomDelta = (Math.random() - 0.5) * 0.08;
        state.speedFactor = Math.max(
          0.8,
          Math.min(1.2, state.speedFactor + randomDelta),
        );

        const currentPos = computePosition(state, geom, false);
        const blocked = hasBlockingIncidentAhead(
          currentPos.lng,
          currentPos.lat,
          currentPos.bearing,
          activeIncidents,
        );

        if (!blocked) {
          const speedKmh = BASE_SPEED_KMH[geom.route.type] * state.speedFactor;
          const deltaProgress = (speedKmh * dtHours) / geom.lengthKm;
          let nextProgress = state.progress + state.direction * deltaProgress;

          if (nextProgress >= 1) {
            nextProgress = 1 - (nextProgress - 1);
            state.direction = -1;
          } else if (nextProgress <= 0) {
            nextProgress = Math.abs(nextProgress);
            state.direction = 1;
          }
          state.progress = Math.max(0, Math.min(1, nextProgress));
        }

        nextPositions.push(computePosition(state, geom, blocked));
      }

      setPositions(nextPositions);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs, routeMap, timeScale]);

  return positions;
}
