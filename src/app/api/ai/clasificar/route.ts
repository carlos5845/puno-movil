import { NextResponse } from "next/server";

/**
 * Placeholder del Módulo M6 (IA — clasificación de reportes).
 * Será implementado por el Agente M6 usando AI_API_KEY (solo servidor).
 */
export async function POST() {
  return NextResponse.json(
    {
      error: "Módulo en construcción — Agente M6",
      code: "NOT_IMPLEMENTED",
    },
    { status: 501 },
  );
}
