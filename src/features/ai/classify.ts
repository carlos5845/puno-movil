import {
  classifyByRules,
  type AnyClassificationResult,
  type ClassificationKind,
  type IncidentClassificationResult,
  type ReportClassificationResult,
} from "./lib/rules";

export async function classifyText(
  text: string,
  kind: "reporte",
): Promise<ReportClassificationResult>;
export async function classifyText(
  text: string,
  kind: "incidente",
): Promise<IncidentClassificationResult>;
export async function classifyText(
  text: string,
  kind?: ClassificationKind,
): Promise<AnyClassificationResult>;
export async function classifyText(
  text: string,
  kind: ClassificationKind = "reporte",
): Promise<AnyClassificationResult> {
  const trimmed = text.trim();
  if (trimmed.length < 5) {
    return classifyByRules(trimmed, kind);
  }

  try {
    const response = await fetch("/api/ai/clasificar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: trimmed, kind }),
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) {
      return classifyByRules(trimmed, kind);
    }

    const data = (await response.json()) as AnyClassificationResult;
    if (
      data &&
      typeof data.category === "string" &&
      typeof data.severity === "string" &&
      typeof data.suggestedAction === "string" &&
      typeof data.confidence === "number"
    ) {
      return data;
    }
  } catch {
    // Nunca lanza error: usa reglas en el cliente como último plan B
  }

  return classifyByRules(trimmed, kind);
}
