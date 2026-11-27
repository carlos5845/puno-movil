import type { AIClassification, ReportCategory, Severity } from "@/lib/types";

export { AIClassificationBadge, VoiceInputButton } from "./placeholders";

export type SpeechToTextState = {
  supported: boolean;
  listening: boolean;
  transcript: string;
  start: () => void;
  stop: () => void;
};

/** Placeholder temporal: será reemplazado por el Agente M6 con Web Speech API. */
export function useSpeechToText(): SpeechToTextState {
  return {
    supported: false,
    listening: false,
    transcript: "",
    start: () => {},
    stop: () => {},
  };
}

/**
 * Placeholder temporal con respaldo heurístico para M6 (IA).
 * Será reemplazado por el Agente M6 con POST /api/ai/clasificar y Web Speech API.
 */
export async function classifyText(
  text: string,
  _kind: "reporte" | "incidente" = "reporte",
): Promise<AIClassification> {
  void _kind;
  const lower = text.toLowerCase();

  let category: ReportCategory = "otro";
  let severity: Severity = "media";
  let suggestedAction =
    "Registrar en bandeja de atención y revisar historial de la unidad.";

  if (
    lower.includes("acoso") ||
    lower.includes("tocamiento") ||
    lower.includes("inapropiado")
  ) {
    category = "acoso";
    severity = "critica";
    suggestedAction =
      "Activar protocolo prioritario y derivar inmediatamente a la autoridad.";
  } else if (
    lower.includes("choca") ||
    lower.includes("celular") ||
    lower.includes("velocidad") ||
    lower.includes("ebrio") ||
    lower.includes("rojo") ||
    lower.includes("peligro")
  ) {
    category = "conduccion_peligrosa";
    severity =
      lower.includes("ebrio") || lower.includes("herido") ? "critica" : "alta";
    suggestedAction =
      "Notificar a la empresa y revisar el historial del conductor.";
  } else if (
    lower.includes("cobro") ||
    lower.includes("pasaje") ||
    lower.includes("tarifa") ||
    lower.includes("escolar") ||
    lower.includes("vuelto")
  ) {
    category = "cobro_indebido";
    severity = "media";
    suggestedAction =
      "Verificar tarifario oficial y emitir advertencia a la unidad.";
  } else if (
    lower.includes("grit") ||
    lower.includes("insult") ||
    lower.includes("maltrat") ||
    lower.includes("groser")
  ) {
    category = "maltrato";
    severity = "alta";
    suggestedAction =
      "Citar al operador de la unidad y registrar falta de trato al usuario.";
  } else if (
    lower.includes("paradero") ||
    lower.includes("desvi") ||
    lower.includes("ruta") ||
    lower.includes("no par")
  ) {
    category = "incumplimiento_ruta";
    severity = "media";
    suggestedAction =
      "Supervisar cumplimiento de recorrido y frecuencias en la línea.";
  }

  return {
    category,
    severity,
    suggestedAction,
    confidence: 0.78,
  };
}
