import {
  lostItemSchema,
  type LostItem,
  type LostItemFilters,
  type LostItemInput,
  type LostItemStatus,
} from "@/lib/types";
import {
  generateId,
  getDbClient,
  getMemoryStore,
  isUsingSupabase,
} from "./runtime";

type LostItemRow = {
  id: string;
  vehicle_id: string;
  description: string;
  photo_url: string | null;
  contact: string;
  status: LostItemStatus;
  created_at: string;
};

function mapLostItem(row: LostItemRow): LostItem {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    description: row.description,
    photoUrl: row.photo_url ?? undefined,
    contact: row.contact,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function getLostItems(
  filters?: LostItemFilters,
): Promise<LostItem[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("lost_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (filters?.status) query = query.eq("status", filters.status);
    if (filters?.vehicleId) query = query.eq("vehicle_id", filters.vehicleId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as LostItemRow[]).map(mapLostItem);
  }

  let items = [...getMemoryStore().lostItems];
  if (filters?.status) items = items.filter((i) => i.status === filters.status);
  if (filters?.vehicleId)
    items = items.filter((i) => i.vehicleId === filters.vehicleId);

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createLostItem(input: LostItemInput): Promise<LostItem> {
  const parsed = lostItemSchema.parse(input);
  const id = generateId("lost");
  const createdAt = new Date().toISOString();

  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("lost_items")
      .insert({
        id,
        vehicle_id: parsed.vehicleId,
        description: parsed.description,
        photo_url: parsed.photoUrl || null,
        contact: parsed.contact,
        status: "pendiente",
        created_at: createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapLostItem(data as LostItemRow);
  }

  const created: LostItem = {
    id,
    vehicleId: parsed.vehicleId,
    description: parsed.description,
    photoUrl: parsed.photoUrl || undefined,
    contact: parsed.contact,
    status: "pendiente",
    createdAt,
  };
  getMemoryStore().lostItems.unshift(created);
  return created;
}

export async function updateLostItemStatus(
  id: string,
  status: LostItemStatus,
): Promise<LostItem | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("lost_items")
      .update({ status })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapLostItem(data as LostItemRow) : null;
  }

  const target = getMemoryStore().lostItems.find((i) => i.id === id);
  if (!target) return null;
  target.status = status;
  return { ...target };
}
