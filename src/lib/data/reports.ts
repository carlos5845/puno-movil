import {
  passengerReportSchema,
  type AIClassification,
  type PassengerReport,
  type PassengerReportInput,
  type ReportCategory,
  type ReportFilters,
  type ReportStatus,
  type Severity,
} from "@/lib/types";
import {
  generateId,
  getDbClient,
  getMemoryStore,
  isUsingSupabase,
} from "./runtime";

type PassengerReportRow = {
  id: string;
  vehicle_id: string;
  driver_id: string;
  category: ReportCategory;
  severity: Severity;
  description: string;
  photo_url: string | null;
  status: ReportStatus;
  ai: AIClassification | null;
  created_at: string;
};

function mapReport(row: PassengerReportRow): PassengerReport {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    driverId: row.driver_id,
    category: row.category,
    severity: row.severity,
    description: row.description,
    photoUrl: row.photo_url ?? undefined,
    status: row.status,
    ai: row.ai ?? undefined,
    createdAt: row.created_at,
  };
}

export async function getReports(
  filters?: ReportFilters,
): Promise<PassengerReport[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("passenger_reports")
      .select("*")
      .order("created_at", { ascending: false });
    if (filters?.status) query = query.eq("status", filters.status);
    if (filters?.category) query = query.eq("category", filters.category);
    if (filters?.severity) query = query.eq("severity", filters.severity);
    if (filters?.vehicleId) query = query.eq("vehicle_id", filters.vehicleId);
    if (filters?.driverId) query = query.eq("driver_id", filters.driverId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as PassengerReportRow[]).map(mapReport);
  }

  let items = [...getMemoryStore().reports];
  if (filters?.status) items = items.filter((r) => r.status === filters.status);
  if (filters?.category)
    items = items.filter((r) => r.category === filters.category);
  if (filters?.severity)
    items = items.filter((r) => r.severity === filters.severity);
  if (filters?.vehicleId)
    items = items.filter((r) => r.vehicleId === filters.vehicleId);
  if (filters?.driverId)
    items = items.filter((r) => r.driverId === filters.driverId);

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createPassengerReport(
  input: PassengerReportInput,
  ai?: AIClassification,
): Promise<PassengerReport> {
  const parsed = passengerReportSchema.parse(input);
  const id = generateId("rep");
  const createdAt = new Date().toISOString();

  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("passenger_reports")
      .insert({
        id,
        vehicle_id: parsed.vehicleId,
        driver_id: parsed.driverId,
        category: parsed.category,
        severity: parsed.severity,
        description: parsed.description,
        photo_url: parsed.photoUrl || null,
        status: "pendiente",
        ai: ai ?? null,
        created_at: createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapReport(data as PassengerReportRow);
  }

  const created: PassengerReport = {
    id,
    vehicleId: parsed.vehicleId,
    driverId: parsed.driverId,
    category: parsed.category,
    severity: parsed.severity,
    description: parsed.description,
    photoUrl: parsed.photoUrl || undefined,
    status: "pendiente",
    ai,
    createdAt,
  };
  getMemoryStore().reports.unshift(created);
  return created;
}

export async function updateReportStatus(
  id: string,
  status: ReportStatus,
): Promise<PassengerReport | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("passenger_reports")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapReport(data as PassengerReportRow) : null;
  }

  const target = getMemoryStore().reports.find((r) => r.id === id);
  if (!target) return null;
  target.status = status;
  return { ...target };
}

export async function updateReportAI(
  id: string,
  ai: AIClassification,
): Promise<PassengerReport | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("passenger_reports")
      .update({ ai })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapReport(data as PassengerReportRow) : null;
  }

  const target = getMemoryStore().reports.find((r) => r.id === id);
  if (!target) return null;
  target.ai = ai;
  return { ...target };
}
