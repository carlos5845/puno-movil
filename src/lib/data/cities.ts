import type { City } from "@/lib/types";
import { getDbClient, getMemoryStore, isUsingSupabase } from "./runtime";

type CityRow = {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
};

function mapCity(row: CityRow): City {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    lat: Number(row.lat),
    lng: Number(row.lng),
  };
}

export async function getCities(): Promise<City[]> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("cities")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return (data as CityRow[]).map(mapCity);
  }
  return [...getMemoryStore().cities];
}

export async function getCityBySlug(slug: string): Promise<City | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("cities")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapCity(data as CityRow) : null;
  }
  return getMemoryStore().cities.find((c) => c.slug === slug) ?? null;
}
