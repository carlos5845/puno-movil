import type { Driver, DriverStats } from "@/lib/types";
import { getRatings } from "./ratings";
import { getReports } from "./reports";
import { getDbClient, getMemoryStore, isUsingSupabase } from "./runtime";

type DriverRow = {
  id: string;
  name: string;
  company_id: string;
  license_number: string;
  photo_url: string | null;
};

function mapDriver(row: DriverRow): Driver {
  return {
    id: row.id,
    name: row.name,
    companyId: row.company_id,
    licenseNumber: row.license_number,
    photoUrl: row.photo_url ?? undefined,
  };
}

export async function getDrivers(companyId?: string): Promise<Driver[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("drivers")
      .select("*")
      .order("name", { ascending: true });
    if (companyId) {
      query = query.eq("company_id", companyId);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as DriverRow[]).map(mapDriver);
  }
  const drivers = getMemoryStore().drivers;
  return companyId
    ? drivers.filter((d) => d.companyId === companyId)
    : [...drivers];
}

export async function getDriverById(id: string): Promise<Driver | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("drivers")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapDriver(data as DriverRow) : null;
  }
  return getMemoryStore().drivers.find((d) => d.id === id) ?? null;
}

export async function getDriverStats(): Promise<DriverStats[]> {
  const [drivers, ratings, reports] = await Promise.all([
    getDrivers(),
    getRatings(),
    getReports(),
  ]);

  return drivers.map((driver) => {
    const driverRatings = ratings.filter((r) => r.driverId === driver.id);
    const driverReports = reports.filter((r) => r.driverId === driver.id);
    const averageStars =
      driverRatings.length > 0
        ? Number(
            (
              driverRatings.reduce((acc, item) => acc + item.stars, 0) /
              driverRatings.length
            ).toFixed(2),
          )
        : 0;

    return {
      driverId: driver.id,
      driverName: driver.name,
      companyId: driver.companyId,
      averageStars,
      ratingsCount: driverRatings.length,
      reportsCount: driverReports.length,
      criticalReportsCount: driverReports.filter(
        (r) => r.severity === "critica" || r.severity === "alta",
      ).length,
    };
  });
}
