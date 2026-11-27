import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/pasajero", "/conductor", "/admin", "/api", "/viaje"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
