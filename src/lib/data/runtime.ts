import { seed } from "@/data/seed";
import { getSupabaseBrowserClient, hasSupabaseEnv } from "@/lib/supabase/client";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  City,
  Company,
  Driver,
  Incident,
  LostItem,
  PassengerReport,
  Rating,
  Route,
  Vehicle,
} from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export type MemoryStore = {
  cities: City[];
  companies: Company[];
  routes: Route[];
  drivers: Driver[];
  vehicles: Vehicle[];
  ratings: Rating[];
  reports: PassengerReport[];
  lostItems: LostItem[];
  incidents: Incident[];
};

const globalForStore = globalThis as typeof globalThis & {
  __punomovilMemoryStore?: MemoryStore;
};

export function isUsingSupabase(): boolean {
  return hasSupabaseEnv();
}

export function getDbClient(): SupabaseClient {
  if (typeof window === "undefined") {
    return getSupabaseServerClient();
  }
  return getSupabaseBrowserClient();
}

export function getMemoryStore(): MemoryStore {
  if (!globalForStore.__punomovilMemoryStore) {
    globalForStore.__punomovilMemoryStore = {
      cities: seed.cities.map((item) => ({ ...item })),
      companies: seed.companies.map((item) => ({ ...item })),
      routes: seed.routes.map((item) => ({
        ...item,
        path: item.path.map((coord) => [coord[0], coord[1]]),
        stops: item.stops.map((stop) => ({ ...stop })),
      })),
      drivers: seed.drivers.map((item) => ({ ...item })),
      vehicles: seed.vehicles.map((item) => ({ ...item })),
      ratings: seed.ratings.map((item) => ({ ...item })),
      reports: seed.reports.map((item) => ({
        ...item,
        ai: item.ai ? { ...item.ai } : undefined,
      })),
      lostItems: seed.lostItems.map((item) => ({ ...item })),
      incidents: seed.incidents.map((item) => ({ ...item })),
    };
  }
  return globalForStore.__punomovilMemoryStore;
}

export function resetMemoryStore(): void {
  globalForStore.__punomovilMemoryStore = undefined;
}

export function generateId(prefix: string): string {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${randomPart}`;
}
