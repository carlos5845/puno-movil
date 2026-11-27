"use client";

import { useState } from "react";
import type { Incident } from "@/lib/types";

/**
 * Placeholder temporal para M6 (Tiempo Real).
 * Será reemplazado por el Agente M6 con suscripción Supabase Realtime + BroadcastChannel.
 */
export function useLiveIncidents(initial: Incident[]): Incident[] {
  const [incidents] = useState<Incident[]>(initial);
  return incidents;
}
