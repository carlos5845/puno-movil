import {
  ratingSchema,
  type Rating,
  type RatingInput,
  type StarRating,
} from "@/lib/types";
import {
  generateId,
  getDbClient,
  getMemoryStore,
  isUsingSupabase,
} from "./runtime";

type RatingRow = {
  id: string;
  vehicle_id: string;
  driver_id: string;
  stars: number;
  comment: string | null;
  created_at: string;
};

function mapRating(row: RatingRow): Rating {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    driverId: row.driver_id,
    stars: row.stars as StarRating,
    comment: row.comment ?? undefined,
    createdAt: row.created_at,
  };
}

export async function getRatings(vehicleId?: string): Promise<Rating[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("ratings")
      .select("*")
      .order("created_at", { ascending: false });
    if (vehicleId) {
      query = query.eq("vehicle_id", vehicleId);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as RatingRow[]).map(mapRating);
  }
  const items = getMemoryStore().ratings;
  const filtered = vehicleId
    ? items.filter((r) => r.vehicleId === vehicleId)
    : items;
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRating(input: RatingInput): Promise<Rating> {
  const parsed = ratingSchema.parse(input);
  const id = generateId("rat");
  const createdAt = new Date().toISOString();

  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("ratings")
      .insert({
        id,
        vehicle_id: parsed.vehicleId,
        driver_id: parsed.driverId,
        stars: parsed.stars,
        comment: parsed.comment || null,
        created_at: createdAt,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapRating(data as RatingRow);
  }

  const created: Rating = {
    id,
    vehicleId: parsed.vehicleId,
    driverId: parsed.driverId,
    stars: parsed.stars as StarRating,
    comment: parsed.comment || undefined,
    createdAt,
  };
  getMemoryStore().ratings.unshift(created);
  return created;
}
