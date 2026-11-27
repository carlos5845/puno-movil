import type {
  IncidentType,
  ReportCategory,
  Severity,
} from "@/lib/types";

export type ClassificationKind = "reporte" | "incidente";
export type ClassificationSource = "llm" | "reglas";

export type ReportClassificationResult = {
  category: ReportCategory;
  severity: Severity;
  suggestedAction: string;
  confidence: number;
  source: ClassificationSource;
};

export type IncidentClassificationResult = {
  category: IncidentType;
  severity: Severity;
  suggestedAction: string;
  confidence: number;
  source: ClassificationSource;
};

export type AnyClassificationResult =
  | ReportClassificationResult
  | IncidentClassificationResult;

type RuleEntry<T extends string> = {
  category: T;
  keywords: { term: string; weight: number }[];
  defaultSeverity: Severity;
  suggestedAction: string;
};

const REPORT_RULES: RuleEntry<ReportCategory>[] = [
  {
    category: "acoso",
    keywords: [
      { term: "acoso", weight: 5 },
      { term: "acos", weight: 4 },
      { term: "tocamiento", weight: 5 },
      { term: "manose", weight: 5 },
      { term: "inapropiad", weight: 3 },
      { term: "hostig", weight: 4 },
    ],
    defaultSeverity: "critica",
    suggestedAction:
      "Activar protocolo prioritario de atención y derivar de inmediato a la PNP / CEM.",
  },
  {
    category: "conduccion_peligrosa",
    keywords: [
      { term: "ebrio", weight: 6 },
      { term: "borrach", weight: 6 },
      { term: "alcohol", weight: 5 },
      { term: "choca", weight: 4 },
      { term: "celular", weight: 3 },
      { term: "velocidad", weight: 4 },
      { term: "temerari", weight: 4 },
      { term: "luz roja", weight: 5 },
      { term: "semáforo", weight: 3 },
      { term: "semaforo", weight: 3 },
      { term: "curva", weight: 2 },
      { term: "frenó brusco", weight: 3 },
      { term: "freno brusco", weight: 3 },
    ],
    defaultSeverity: "alta",
    suggestedAction:
      "Notificar a la empresa y revisar el historial de conducción de la unidad.",
  },
  {
    category: "cobro_indebido",
    keywords: [
      { term: "cobro", weight: 4 },
      { term: "cobró", weight: 4 },
      { term: "pasaje", weight: 4 },
      { term: "escolar", weight: 4 },
      { term: "universitario", weight: 4 },
      { term: "medio pasaje", weight: 5 },
      { term: "vuelto", weight: 3 },
      { term: "tarifa", weight: 4 },
      { term: "boleto", weight: 2 },
    ],
    defaultSeverity: "media",
    suggestedAction:
      "Notificar a la empresa y fiscalizar el tarifario oficial y pasaje escolar.",
  },
  {
    category: "maltrato",
    keywords: [
      { term: "grit", weight: 4 },
      { term: "insult", weight: 4 },
      { term: "maltrat", weight: 5 },
      { term: "groser", weight: 4 },
      { term: "empuj", weight: 4 },
      { term: "agresi", weight: 5 },
      { term: "golpe", weight: 5 },
      { term: "cobrador", weight: 2 },
    ],
    defaultSeverity: "alta",
    suggestedAction:
      "Citar al operador de la unidad y registrar falta de trato al pasajero.",
  },
  {
    category: "incumplimiento_ruta",
    keywords: [
      { term: "no paró", weight: 5 },
      { term: "no paro", weight: 5 },
      { term: "paradero", weight: 3 },
      { term: "desvi", weight: 4 },
      { term: "desví", weight: 4 },
      { term: "ruta", weight: 2 },
      { term: "dio la vuelta", weight: 4 },
      { term: "no llegó", weight: 3 },
      { term: "no llego", weight: 3 },
    ],
    defaultSeverity: "media",
    suggestedAction:
      "Supervisar cumplimiento del recorrido autorizado y paraderos de la línea.",
  },
];

const INCIDENT_RULES: RuleEntry<IncidentType>[] = [
  {
    category: "bloqueo",
    keywords: [
      { term: "bloqueo", weight: 6 },
      { term: "paro", weight: 5 },
      { term: "piedra", weight: 4 },
      { term: "manifestaci", weight: 4 },
      { term: "marcha", weight: 3 },
      { term: "cerrad", weight: 3 },
      { term: "piquete", weight: 5 },
    ],
    defaultSeverity: "alta",
    suggestedAction:
      "Alertar a las unidades de la ruta y sugerir desvío alterno.",
  },
  {
    category: "accidente",
    keywords: [
      { term: "accidente", weight: 6 },
      { term: "choque", weight: 5 },
      { term: "choco", weight: 4 },
      { term: "atropell", weight: 6 },
      { term: "volcad", weight: 6 },
      { term: "herido", weight: 6 },
      { term: "ambulancia", weight: 5 },
    ],
    defaultSeverity: "critica",
    suggestedAction:
      "Comunicar a emergencias (105 / SAMU) y alertar detención en el tramo.",
  },
  {
    category: "falla_mecanica",
    keywords: [
      { term: "falla", weight: 4 },
      { term: "mecanic", weight: 5 },
      { term: "mecánic", weight: 5 },
      { term: "llanta", weight: 4 },
      { term: "neumátic", weight: 4 },
      { term: "motor", weight: 4 },
      { term: "freno", weight: 4 },
      { term: "averi", weight: 4 },
    ],
    defaultSeverity: "media",
    suggestedAction:
      "Despachar unidad de reemplazo y actualizar frecuencia en la línea.",
  },
  {
    category: "congestion",
    keywords: [
      { term: "congesti", weight: 5 },
      { term: "tráfico", weight: 4 },
      { term: "trafico", weight: 4 },
      { term: "cola", weight: 3 },
      { term: "atasc", weight: 4 },
      { term: "obras", weight: 3 },
      { term: "feria", weight: 3 },
    ],
    defaultSeverity: "media",
    suggestedAction:
      "Informar demora estimada a los pasajeros de los paraderos siguientes.",
  },
  {
    category: "clima",
    keywords: [
      { term: "graniz", weight: 5 },
      { term: "lluvia", weight: 4 },
      { term: "neblina", weight: 4 },
      { term: "viento", weight: 4 },
      { term: "helada", weight: 4 },
      { term: "tormenta", weight: 5 },
      { term: "oleaje", weight: 5 },
    ],
    defaultSeverity: "alta",
    suggestedAction:
      "Recomendar reducción de velocidad y precaución en el corredor afectado.",
  },
  {
    category: "seguridad",
    keywords: [
      { term: "robo", weight: 5 },
      { term: "asalto", weight: 6 },
      { term: "delincuen", weight: 5 },
      { term: "pelea", weight: 4 },
      { term: "alumbrado", weight: 3 },
      { term: "peligros", weight: 3 },
    ],
    defaultSeverity: "alta",
    suggestedAction:
      "Notificar a Serenazgo / PNP local y alertar precaución en el paradero.",
  },
];

function adjustSeverityByContext(text: string, base: Severity): Severity {
  const lower = text.toLowerCase();
  if (
    lower.includes("herido") ||
    lower.includes("ebrio") ||
    lower.includes("borrach") ||
    lower.includes("agresi") ||
    lower.includes("golpe") ||
    lower.includes("acoso") ||
    lower.includes("atropell") ||
    lower.includes("volcad")
  ) {
    return "critica";
  }
  if (
    lower.includes("escolar") ||
    lower.includes("bloqueo total") ||
    lower.includes("grit") ||
    lower.includes("luz roja")
  ) {
    return base === "critica" ? "critica" : "alta";
  }
  if (
    lower.includes("música") ||
    lower.includes("musica") ||
    lower.includes("sucia") ||
    lower.includes("demora leve")
  ) {
    return "baja";
  }
  return base;
}

export function classifyByRules(
  text: string,
  kind: "reporte",
): ReportClassificationResult;
export function classifyByRules(
  text: string,
  kind: "incidente",
): IncidentClassificationResult;
export function classifyByRules(
  text: string,
  kind: ClassificationKind,
): AnyClassificationResult;
export function classifyByRules(
  text: string,
  kind: ClassificationKind,
): AnyClassificationResult {
  const lower = text.toLowerCase();

  if (kind === "reporte") {
    let bestRule: RuleEntry<ReportCategory> | null = null;
    let bestScore = 0;

    for (const rule of REPORT_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (lower.includes(kw.term)) {
          score += kw.weight;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestRule = rule;
      }
    }

    if (!bestRule) {
      return {
        category: "otro",
        severity: adjustSeverityByContext(text, "baja"),
        suggestedAction:
          "Registrar en bandeja de atención para revisión del equipo de gestión.",
        confidence: 0.62,
        source: "reglas",
      };
    }

    const severity = adjustSeverityByContext(text, bestRule.defaultSeverity);
    const confidence = Number(
      Math.min(0.92, 0.68 + bestScore * 0.04).toFixed(2),
    );

    return {
      category: bestRule.category,
      severity,
      suggestedAction: bestRule.suggestedAction.slice(0, 120),
      confidence,
      source: "reglas",
    };
  }

  let bestRule: RuleEntry<IncidentType> | null = null;
  let bestScore = 0;

  for (const rule of INCIDENT_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw.term)) {
        score += kw.weight;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (!bestRule) {
    return {
      category: "otro",
      severity: adjustSeverityByContext(text, "media"),
      suggestedAction:
        "Monitorear el tramo reportado y validar con otras unidades cercanas.",
      confidence: 0.62,
      source: "reglas",
    };
  }

  const severity = adjustSeverityByContext(text, bestRule.defaultSeverity);
  const confidence = Number(
    Math.min(0.92, 0.68 + bestScore * 0.04).toFixed(2),
  );

  return {
    category: bestRule.category,
    severity,
    suggestedAction: bestRule.suggestedAction.slice(0, 120),
    confidence,
    source: "reglas",
  };
}
