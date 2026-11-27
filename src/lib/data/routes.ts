import type { LngLat, Route, Stop, TransportType } from "@/lib/types";
import { getDbClient, getMemoryStore, isUsingSupabase } from "./runtime";

type StopRow = {
  id: string;
  route_id: string;
  name: string;
  lat: number;
  lng: number;
  stop_order: number;
};

type RouteRow = {
  id: string;
  slug: string;
  code: string;
  name: string;
  city_slug: string;
  company_id: string;
  type: TransportType;
  color: string;
  fare: number;
  path: LngLat[];
  frequency_min: number;
  schedule: string;
  stops?: StopRow[];
};

function mapStop(row: StopRow): Stop {
  return {
    id: row.id,
    routeId: row.route_id,
    name: row.name,
    lat: Number(row.lat),
    lng: Number(row.lng),
    order: Number(row.stop_order),
  };
}

function mapRoute(row: RouteRow): Route {
  const stops = (row.stops ?? [])
    .map(mapStop)
    .sort((a, b) => a.order - b.order);

  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    name: row.name,
    citySlug: row.city_slug,
    companyId: row.company_id,
    type: row.type,
    color: row.color,
    fare: Number(row.fare),
    path: Array.isArray(row.path) ? row.path : [],
    stops,
    frequencyMin: Number(row.frequency_min),
    schedule: row.schedule,
  };
}

export async function getRoutes(citySlug?: string): Promise<Route[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("routes")
      .select("*, stops(*)")
      .order("code", { ascending: true });
    if (citySlug) {
      query = query.eq("city_slug", citySlug);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as RouteRow[]).map(mapRoute);
  }
  const routes = getMemoryStore().routes;
  return citySlug
    ? routes.filter((r) => r.citySlug === citySlug)
    : [...routes];
}

export async function getRouteBySlug(
  citySlug: string,
  routeSlug: string,
): Promise<Route | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("routes")
      .select("*, stops(*)")
      .eq("city_slug", citySlug)
      .eq("slug", routeSlug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapRoute(data as RouteRow) : null;
  }
  return (
    getMemoryStore().routes.find(
      (r) => r.citySlug === citySlug && r.slug === routeSlug,
    ) ?? null
  );
}

export async function getRouteById(id: string): Promise<Route | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("routes")
      .select("*, stops(*)")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapRoute(data as RouteRow) : null;
  }
  return getMemoryStore().routes.find((r) => r.id === id) ?? null;
}
