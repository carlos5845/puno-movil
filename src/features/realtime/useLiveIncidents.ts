"use client";

import { useEffect, useMemo, useState } from "react";
import { getIncidents, isUsingSupabase } from "@/lib/data";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Incident,
  IncidentSource,
  IncidentStatus,
  IncidentType,
  Severity,
} from "@/lib/types";
import {
  LOCAL_BROADCAST_CHANNEL,
  SUPABASE_REALTIME_CHANNEL,
} from "./publish";

export type LiveIncidentsOptions = {
  routeId?: string;
  citySlug?: string;
};

export type RealtimeMode = "supabase" | "local";

export type UseLiveIncidentsReturn = {
  incidents: Incident[];
  latest: Incident | null;
  connected: boolean;
  mode: RealtimeMode;
};

type RawIncidentRow = {
  id: string;
  vehicle_id?: string | null;
  driver_id?: string | null;
  route_id?: string | null;
  type: IncidentType;
  description: string;
  photo_url?: string | null;
  lat: number;
  lng: number;
  severity: Severity;
  status: IncidentStatus;
  source: IncidentSource;
  created_at: string;
};

function mapRawIncident(row: RawIncidentRow): Incident {
  return {
    id: row.id,
    vehicleId: row.vehicle_id ?? undefined,
    driverId: row.driver_id ?? undefined,
    routeId: row.route_id ?? undefined,
    type: row.type,
    description: row.description,
    photoUrl: row.photo_url ?? undefined,
    lat: Number(row.lat),
    lng: Number(row.lng),
    severity: row.severity,
    status: row.status,
    source: row.source,
    createdAt: row.created_at,
  };
}

function upsertIncident(list: Incident[], incoming: Incident): Incident[] {
  const idx = list.findIndex((item) => item.id === incoming.id);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = incoming;
    return copy;
  }
  return [incoming, ...list];
}

export function useLiveIncidents(
  initial: Incident[],
  options?: LiveIncidentsOptions,
): UseLiveIncidentsReturn {
  const mode: RealtimeMode = isUsingSupabase() ? "supabase" : "local";
  const [allIncidents, setAllIncidents] = useState<Incident[]>(initial);
  const [latest, setLatest] = useState<Incident | null>(null);
  const [connected, setConnected] = useState<boolean>(mode === "local");

  const routeIdFilter = options?.routeId;
  const citySlugFilter = options?.citySlug;

  useEffect(() => {
    const handleIncoming = (incoming: Incident) => {
      if (!incoming || !incoming.id) return;
      setAllIncidents((prev) => upsertIncident(prev, incoming));
      setLatest(incoming);
    };

    // Canal local BroadcastChannel (siempre activo como respaldo rápido entre pestañas)
    let bc: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        bc = new BroadcastChannel(LOCAL_BROADCAST_CHANNEL);
        bc.onmessage = (event: MessageEvent<Incident>) => {
          handleIncoming(event.data);
        };
      } catch {
        bc = null;
      }
    }

    if (mode !== "supabase" || typeof window === "undefined") {
      return () => {
        bc?.close();
      };
    }

    // Refresco inicial en cliente para asegurar incidentes recientes aunque Next.js use caché de navegación
    let cancelled = false;
    void getIncidents()
      .then((fresh) => {
        if (cancelled) return;
        setAllIncidents((prev) => {
          let merged = [...prev];
          for (const item of fresh) {
            merged = upsertIncident(merged, item);
          }
          return merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        });
      })
      .catch(() => {
        // Silencioso si hay error temporal
      });

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(SUPABASE_REALTIME_CHANNEL)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "incidents" },
        (payload) => {
          const row = payload.new as RawIncidentRow | undefined;
          if (row && row.id) {
            handleIncoming(mapRawIncident(row));
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "incidents" },
        (payload) => {
          const row = payload.new as RawIncidentRow | undefined;
          if (row && row.id) {
            handleIncoming(mapRawIncident(row));
          }
        },
      )
      .on("broadcast", { event: "incident" }, (payload) => {
        const inc = payload.payload as Incident | undefined;
        if (inc && inc.id) {
          handleIncoming(inc);
        }
      })
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      cancelled = true;
      bc?.close();
      void supabase.removeChannel(channel);
    };
  }, [mode]);

  const filteredIncidents = useMemo(() => {
    return allIncidents.filter((inc) => {
      if (routeIdFilter && inc.routeId !== routeIdFilter) {
        return false;
      }
      if (citySlugFilter && inc.routeId) {
        const prefix = citySlugFilter.slice(0, 3).toLowerCase();
        if (
          !inc.routeId.toLowerCase().includes(prefix) &&
          !inc.description.toLowerCase().includes(citySlugFilter.toLowerCase())
        ) {
          return false;
        }
      }
      return true;
    });
  }, [allIncidents, citySlugFilter, routeIdFilter]);

  return {
    incidents: filteredIncidents,
    latest,
    connected,
    mode,
  };
}
