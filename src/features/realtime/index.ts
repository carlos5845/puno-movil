"use client";

import { useEffect, useState } from "react";
import type { Incident } from "@/lib/types";

const BROADCAST_CHANNEL_NAME = "punomovil-incidents";

/**
 * Placeholder temporal con BroadcastChannel local para M6 (Tiempo Real).
 * Será reemplazado por el Agente M6 con suscripción Supabase Realtime + LiveIndicator.
 */
export function useLiveIncidents(initial: Incident[]): Incident[] {
  const [incidents, setIncidents] = useState<Incident[]>(initial);

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return;
    }

    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<Incident>) => {
      const incoming = event.data;
      if (!incoming || !incoming.id) return;
      setIncidents((prev) => {
        if (prev.some((item) => item.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
    };

    return () => {
      channel.close();
    };
  }, []);

  return incidents;
}

export async function publishIncidentEvent(incident: Incident): Promise<void> {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return;
  }
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.postMessage(incident);
    channel.close();
  } catch {
    // Silencioso si el navegador bloquea BroadcastChannel
  }
}
