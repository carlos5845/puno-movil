import {
  incidentSchema,
  type Incident,
  type IncidentFilters,
  type IncidentInput,
  type IncidentSource,
  type IncidentStatus,
  type IncidentType,
  type Severity,
} from "@/lib/types";
import {
  generateId,
  getDbClient,
  getMemoryStore,
  isUsingSupabase,
} from "./runtime";

type IncidentRow = {
  id: string;
  vehicle_id: string | null;
  driver_id: string | null;
  route_id: string | null;
  type: IncidentType;
  description: string;
  photo_url: string | null;
  lat: number;
  lng: number;
  severity: Severity;
  status: IncidentStatus;
  source: IncidentSource;
  created_at: string;
};

function mapIncident(row: IncidentRow): Incident {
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

export async function getIncidents(
  filters?: IncidentFilters,
): Promise<Incident[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("incidents")
      .select("*")
      .order("created_at", { ascending: false });
    if (filters?.status) query = query.eq("status", filters.status);
    if (filters?.type) query = query.eq("type", filters.type);
    if (filters?.severity) query = query.eq("severity", filters.severity);
    if (filters?.routeId) query = query.eq("route_id", filters.routeId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as IncidentRow[]).map(mapIncident);
  }

  let items = [...getMemoryStore().incidents];
  if (filters?.status) items = items.filter((i) => i.status === filters.status);
  if (filters?.type) items = items.filter((i) => i.type === filters.type);
  if (filters?.severity)
    items = items.filter((i) => i.severity === filters.severity);
  if (filters?.routeId)
    items = items.filter((i) => i.routeId === filters.routeId);

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createIncident(input: IncidentInput): Promise<Incident> {
  const parsed = incidentSchema.parse(input);
  const id = generateId("inc");
  const createdAt = new Date().toISOString();

  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("incidents")
      .insert({
        id,
        vehicle_id: parsed.vehicleId || null,
        driver_id: parsed.driverId || null,
        route_id: parsed.routeId || null,
        type: parsed.type,
        description: parsed.description,
        photo_url: parsed.photoUrl || null,
        lat: parsed.lat,
        lng: parsed.lng,
        severity: parsed.severity,
        status: "reportado",
        source: parsed.source,
        created_at: createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapIncident(data as IncidentRow);
  }

  const created: Incident = {
    id,
    vehicleId: parsed.vehicleId || undefined,
    driverId: parsed.driverId || undefined,
    routeId: parsed.routeId || undefined,
    type: parsed.type,
    description: parsed.description,
    photoUrl: parsed.photoUrl || undefined,
    lat: parsed.lat,
    lng: parsed.lng,
    severity: parsed.severity,
    status: "reportado",
    source: parsed.source,
    createdAt,
  };
  getMemoryStore().incidents.unshift(created);
  return created;
}

export async function updateIncidentStatus(
  id: string,
  status: IncidentStatus,
): Promise<Incident | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("incidents")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapIncident(data as IncidentRow) : null;
  }

  const target = getMemoryStore().incidents.find((i) => i.id === id);
  if (!target) return null;
  target.status = status;
  return { ...target };
}
