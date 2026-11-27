"use client";

import { isUsingSupabase } from "@/lib/data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Incident } from "@/lib/types";

export const LOCAL_BROADCAST_CHANNEL = "punomovil-incidentes";
export const SUPABASE_REALTIME_CHANNEL = "incidentes";

/**
 * Difunde un incidente recién creado:
 * - Siempre emite por BroadcastChannel('punomovil-incidentes') para entrega <1s entre pestañas locales.
 * - Si Supabase está configurado, envía además un evento broadcast en el canal 'incidentes'.
 */
export async function publishIncidentEvent(incident: Incident): Promise<void> {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    try {
      const bc = new BroadcastChannel(LOCAL_BROADCAST_CHANNEL);
      bc.postMessage(incident);
      bc.close();
    } catch {
      // Silencioso si el navegador restringe BroadcastChannel
    }
  }

  if (isUsingSupabase() && typeof window !== "undefined") {
    try {
      const supabase = getSupabaseBrowserClient();
      const channel = supabase.channel(SUPABASE_REALTIME_CHANNEL);
      await new Promise<void>((resolve) => {
        const timeout = window.setTimeout(() => resolve(), 1500);
        channel.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            window.clearTimeout(timeout);
            void channel
              .send({
                type: "broadcast",
                event: "incident",
                payload: incident,
              })
              .finally(() => resolve());
          }
        });
      });
      await supabase.removeChannel(channel);
    } catch {
      // Si el broadcast falla, la inserción en Postgres igual dispara postgres_changes
    }
  }
}
