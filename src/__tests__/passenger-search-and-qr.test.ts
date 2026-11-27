import { describe, expect, it } from "vitest";
import { ROUTES } from "@/data/seed";
import {
  decodeSafeTripToken,
  encodeSafeTripToken,
  extractVehicleCodeFromQr,
} from "@/features/passenger/lib/safeTrip";
import { findRoutesBetween } from "@/features/passenger/lib/search";

describe("M2 · Buscador de rutas, QR y Viaje Seguro", () => {
  it("encuentra ruta directa Terminal Terrestre → Ciudad Universitaria UNA", () => {
    const results = findRoutesBetween("stp-l12-2", "stp-l12-6", ROUTES);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.kind).toBe("directa");
    expect(results[0]?.legs[0]?.route.code).toBe("L12");
  });

  it("propone 1 transbordo cuando no existe ruta directa entre dos paraderos", () => {
    // Plaza Alto Puno (L04) → Islas de los Uros (LAC-01) o Ciudad Universitaria UNA (L12)
    const results = findRoutesBetween("stp-l04-1", "stp-l12-6", ROUTES);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.kind).toBe("transbordo");
    expect(results[0]?.legs.length).toBe(2);
  });

  it("codifica y decodifica el token base64url de viaje seguro sin datos personales", () => {
    const startedAt = "2026-11-27T15:00:00.000Z";
    const token = encodeSafeTripToken("pun-l12-034", startedAt);
    const decoded = decodeSafeTripToken(token);

    expect(decoded).toEqual({
      v: "PUN-L12-034",
      t: startedAt,
    });
    expect(decodeSafeTripToken("token-invalido!!!")).toBeNull();
  });

  it("extrae el código de unidad desde una URL de QR o desde texto plano", () => {
    expect(
      extractVehicleCodeFromQr(
        "https://puno-movil.vercel.app/pasajero?unidad=PUN-L12-034",
      ),
    ).toBe("PUN-L12-034");
    expect(extractVehicleCodeFromQr("  jul-l07-102 ")).toBe("JUL-L07-102");
  });
});
