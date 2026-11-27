import type { Company, CompanyStats } from "@/lib/types";
import { getRatings } from "./ratings";
import { getReports } from "./reports";
import { getRoutes } from "./routes";
import { getDbClient, getMemoryStore, isUsingSupabase } from "./runtime";
import { getVehicles } from "./vehicles";

type CompanyRow = {
  id: string;
  slug: string;
  name: string;
  city_slug: string;
  phone: string | null;
};

function mapCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    citySlug: row.city_slug,
    phone: row.phone ?? undefined,
  };
}

export async function getCompanies(citySlug?: string): Promise<Company[]> {
  if (isUsingSupabase()) {
    let query = getDbClient()
      .from("companies")
      .select("*")
      .order("name", { ascending: true });
    if (citySlug) {
      query = query.eq("city_slug", citySlug);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as CompanyRow[]).map(mapCompany);
  }
  const companies = getMemoryStore().companies;
  return citySlug
    ? companies.filter((c) => c.citySlug === citySlug)
    : [...companies];
}

export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  if (isUsingSupabase()) {
    const { data, error } = await getDbClient()
      .from("companies")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapCompany(data as CompanyRow) : null;
  }
  return getMemoryStore().companies.find((c) => c.slug === slug) ?? null;
}

export async function getCompanyStats(): Promise<CompanyStats[]> {
  const [companies, routes, vehicles, ratings, reports] = await Promise.all([
    getCompanies(),
    getRoutes(),
    getVehicles(),
    getRatings(),
    getReports(),
  ]);

  const vehicleCompanyMap = new Map<string, string>(
    vehicles.map((v) => [v.id, v.companyId]),
  );

  return companies.map((company) => {
    const companyRoutes = routes.filter((r) => r.companyId === company.id);
    const companyVehicles = vehicles.filter((v) => v.companyId === company.id);
    const companyRatings = ratings.filter(
      (r) => vehicleCompanyMap.get(r.vehicleId) === company.id,
    );
    const companyReports = reports.filter(
      (r) => vehicleCompanyMap.get(r.vehicleId) === company.id,
    );

    const averageStars =
      companyRatings.length > 0
        ? Number(
            (
              companyRatings.reduce((acc, item) => acc + item.stars, 0) /
              companyRatings.length
            ).toFixed(2),
          )
        : 0;

    return {
      companyId: company.id,
      companyName: company.name,
      citySlug: company.citySlug,
      routesCount: companyRoutes.length,
      vehiclesCount: companyVehicles.length,
      averageStars,
      ratingsCount: companyRatings.length,
      reportsCount: companyReports.length,
      openReportsCount: companyReports.filter(
        (r) => r.status === "pendiente" || r.status === "en_atencion",
      ).length,
    };
  });
}
