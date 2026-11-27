import { describe, expect, it } from "vitest";
import { classifyByRules } from "@/features/ai/lib/rules";

describe("M6 · Clasificador IA por reglas (Plan B offline)", () => {
  it("clasifica cobro indebido con maltrato a escolar como gravedad alta", () => {
    const res = classifyByRules(
      "el cobrador no quiso aceptar pasaje escolar y le gritó a mi hijo",
      "reporte",
    );
    expect(res.category).toBe("cobro_indebido");
    expect(res.severity).toBe("alta");
    expect(res.source).toBe("reglas");
    expect(res.confidence).toBeGreaterThan(0.7);
  });

  it("clasifica conducción con celular como conduccion_peligrosa", () => {
    const res = classifyByRules(
      "el chofer iba hablando por celular y casi choca en la curva",
      "reporte",
    );
    expect(res.category).toBe("conduccion_peligrosa");
    expect(res.severity).toBe("alta");
  });

  it("clasifica acoso como gravedad crítica", () => {
    const res = classifyByRules(
      "hubo acoso a una pasajera dentro de la combi",
      "reporte",
    );
    expect(res.category).toBe("acoso");
    expect(res.severity).toBe("critica");
  });

  it("clasifica incidentes de conductor: bloqueo y accidente con heridos", () => {
    const bloqueo = classifyByRules(
      "hay un bloqueo con piedras en la salida a Juliaca",
      "incidente",
    );
    expect(bloqueo.category).toBe("bloqueo");
    expect(bloqueo.severity).toBe("alta");

    const accidente = classifyByRules(
      "choque fuerte con heridos en la avenida Independencia",
      "incidente",
    );
    expect(accidente.category).toBe("accidente");
    expect(accidente.severity).toBe("critica");
  });
});
