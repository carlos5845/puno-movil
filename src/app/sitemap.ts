import type { MetadataRoute } from "next";
import { getCities, getCompanies, getRoutes } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app";

  const [cities, routes, companies] = await Promise.all([
    getCities(),
    getRoutes(),
    getCompanies(),
  ]);

  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/alertas`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
  ];

  const cityEntries: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${siteUrl}/rutas/${city.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  const routeEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${siteUrl}/rutas/${route.citySlug}/${route.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const companyEntries: MetadataRoute.Sitemap = companies.map((company) => ({
    url: `${siteUrl}/empresas/${company.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    ...staticEntries,
    ...cityEntries,
    ...routeEntries,
    ...companyEntries,
  ];
}
