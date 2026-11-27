import type { Vehicle } from "@/lib/types";
import { getDbClient, getMemoryStore, isUsingSupabase } from "./runtime";

type VehicleRow = {
  id: string;
  code: string;
  plate: string;
  route_id: string;
  company_id: string;
  driver_id: string;
  capacity: number;
};

function mapVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    code: row.code,
    plate: row.plate,
    routeId: row.route_id,
    companyId: row.company_id,
    driverId: row.driver_id,
    capacity: Number(row.capacity),
  };
}

export async function getVehicles(routeId?: string): Promise<Vehicle[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("vehicles")
      .select("*")
      .order("code", { ascending: true });
    if (routeId) {
      query = query.eq("route_id", routeId);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as VehicleRow[]).map(mapVehicle);
  }
  const vehicles = getMemoryStore().vehicles;
  return routeId
    ? vehicles.filter((v) => v.routeId === routeId)
    : [...vehicles];
}

export async function getVehicleByCode(code: string): Promise<Vehicle | null> {
  const normalized = code.trim().toUpperCase();
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("vehicles")
      .select("*")
      .eq("code", normalized)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapVehicle(data as VehicleRow) : null;
  }
  return (
    getMemoryStore().vehicles.find(
      (v) => v.code.toUpperCase() === normalized,
    ) ?? null
  );
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("vehicles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapVehicle(data as VehicleRow) : null;
  }
  return getMemoryStore().vehicles.find((v) => v.id === id) ?? null;
}
