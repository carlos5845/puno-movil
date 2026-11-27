import { describe, expect, it } from "vitest";
import { ROUTES } from "@/data/seed";
import { computeRoadStatus, estimateEtaMinutes } from "@/features/map/geo";
import type { Incident } from "@/lib/types";

describe("M1 · Lógica geoespacial (semáforo vial y ETA)", () => {
  const linea12 = ROUTES.find((r) => r.id === "route-pun-l12")!;

  it("marca una ruta como libre cuando no hay incidentes activos cercanos", () => {
    expect(computeRoadStatus(linea12, [])).toBe("libre");
  });

  it("marca una ruta como bloqueada si hay un bloqueo o accidente activo a <= 300 m", () => {
    const bloqueo: Incident = {
      id: "test-inc-1",
      routeId: linea12.id,
      type: "bloqueo",
      description: "Bloqueo en Jr. Lima",
      lat: -15.8432,
      lng: -70.0205,
      severity: "alta",
      status: "reportado",
      source: "conductor",
      createdAt: new Date().toISOString(),
    };

    expect(computeRoadStatus(linea12, [bloqueo])).toBe("bloqueada");
  });

  it("ignora incidentes resueltos al calcular el semáforo", () => {
    const resuelto: Incident = {
      id: "test-inc-2",
      routeId: linea12.id,
      type: "bloqueo",
      description: "Bloqueo ya liberado",
      lat: -15.8432,
      lng: -70.0205,
      severity: "critica",
      status: "resuelto",
      source: "conductor",
      createdAt: new Date().toISOString(),
    };

    expect(computeRoadStatus(linea12, [resuelto])).toBe("libre");
  });

  it("marca una ruta en riesgo ante congestión o clima de gravedad media/alta a <= 300 m", () => {
    const congestion: Incident = {
      id: "test-inc-3",
      routeId: linea12.id,
      type: "congestion",
      description: "Congestión fuerte en Parque Pino",
      lat: -15.8432,
      lng: -70.0205,
      severity: "media",
      status: "reportado",
      source: "conductor",
      createdAt: new Date().toISOString(),
    };

    expect(computeRoadStatus(linea12, [congestion])).toBe("riesgo");
  });

  it("estima minutos coherentes hasta un paradero sobre la ruta", () => {
    const firstStop = linea12.stops[0]!;
    const lastStop = linea12.stops[linea12.stops.length - 1]!;

    const eta = estimateEtaMinutes(
      {
        vehicleId: "veh-pun-l12-034",
        routeId: linea12.id,
        lng: firstStop.lng,
        lat: firstStop.lat,
        bearing: 0,
        progress: 0,
        speedKmh: 18,
      },
      lastStop,
      linea12,
    );

    expect(eta).toBeGreaterThan(5);
    expect(eta).toBeLessThan(40);
  });
});
