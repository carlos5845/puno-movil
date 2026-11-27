import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  AI_SYSTEM_PROMPT,
  buildUserPrompt,
} from "@/features/ai/lib/prompt";
import {
  classifyByRules,
  type AnyClassificationResult,
} from "@/features/ai/lib/rules";
import {
  incidentTypeValues,
  reportCategoryValues,
  severityValues,
} from "@/lib/schemas";

const requestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(5, { message: "El texto debe tener al menos 5 caracteres" })
    .max(1000, { message: "El texto no puede superar 1000 caracteres" }),
  kind: z.enum(["reporte", "incidente"]),
});

const reportOutputSchema = z.object({
  category: z.enum(reportCategoryValues),
  severity: z.enum(severityValues),
  suggestedAction: z.string().trim().min(5).max(120),
  confidence: z.number().min(0).max(1),
});

const incidentOutputSchema = z.object({
  category: z.enum(incidentTypeValues),
  severity: z.enum(severityValues),
  suggestedAction: z.string().trim().min(5).max(120),
  confidence: z.number().min(0).max(1),
});

// Límite simple en memoria: 20 solicitudes por minuto por IP
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found");
  }
  return JSON.parse(trimmed.slice(start, end + 1));
}

async function callConfiguredLlm(
  text: string,
  kind: "reporte" | "incidente",
): Promise<unknown> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    throw new Error("AI_API_KEY_MISSING");
  }

  const provider = (process.env.AI_PROVIDER ?? "google").toLowerCase();
  const userPrompt = buildUserPrompt(text, kind);
  const timeoutSignal = AbortSignal.timeout(8000);

  if (provider === "anthropic") {
    const model = process.env.AI_MODEL ?? "claude-3-5-haiku-latest";
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 240,
        system: AI_SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
      }),
      signal: timeoutSignal,
    });

    if (!response.ok) {
      throw new Error(`Anthropic HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const rawText =
      data.content?.find((part) => part.type === "text")?.text ?? "";
    return extractJsonObject(rawText);
  }

  // Proveedor por defecto: Google Gemini
  const model = process.env.AI_MODEL ?? "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: AI_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
        maxOutputTokens: 240,
      },
    }),
    signal: timeoutSignal,
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return extractJsonObject(rawText);
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local-client";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Demasiadas solicitudes. Intenta nuevamente en un minuto." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo JSON inválido." },
      { status: 400 },
    );
  }

  const parsedInput = requestSchema.safeParse(body);
  if (!parsedInput.success) {
    return NextResponse.json(
      {
        error: "Datos de entrada inválidos.",
        details: parsedInput.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { text, kind } = parsedInput.data;

  // Intenta LLM si hay AI_API_KEY; ante cualquier fallo o timeout (>8s), usa reglas
  if (process.env.AI_API_KEY) {
    try {
      const rawOutput = await callConfiguredLlm(text, kind);
      if (kind === "reporte") {
        const validated = reportOutputSchema.safeParse(rawOutput);
        if (validated.success) {
          const payload: AnyClassificationResult = {
            ...validated.data,
            source: "llm",
          };
          return NextResponse.json(payload);
        }
      } else {
        const validated = incidentOutputSchema.safeParse(rawOutput);
        if (validated.success) {
          const payload: AnyClassificationResult = {
            ...validated.data,
            source: "llm",
          };
          return NextResponse.json(payload);
        }
      }
    } catch {
      // Sin loguear texto del usuario; cae silenciosamente al clasificador por reglas
    }
  }

  const fallback = classifyByRules(text, kind);
  return NextResponse.json(fallback);
}
