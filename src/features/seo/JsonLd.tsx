import type { City, Company, Route } from "@/lib/types";
import { buildRouteFaqs } from "./faq";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://punomovil.vercel.app";

type RouteJsonLdProps = {
  route: Route;
  city: City;
  company: Company | null;
};

export function RouteJsonLd({ route, city, company }: RouteJsonLdProps) {
  const isBoat = route.type === "lacustre";
  const firstStop = route.stops[0];
  const lastStop = route.stops[route.stops.length - 1];
  const faqs = buildRouteFaqs(route, city);

  const tripSchema = isBoat
    ? {
        "@context": "https://schema.org",
        "@type": "BoatTrip",
        name: route.name,
        departureBoatTerminal: firstStop
          ? { "@type": "BoatTerminal", name: firstStop.name }
          : undefined,
        arrivalBoatTerminal: lastStop
          ? { "@type": "BoatTerminal", name: lastStop.name }
          : undefined,
        provider: company
          ? { "@type": "Organization", name: company.name }
          : undefined,
        offers: {
          "@type": "Offer",
          price: route.fare.toFixed(2),
          priceCurrency: "PEN",
        },
      }
    : {
        "@context": "https://schema.org",
        "@type": "BusTrip",
        name: route.name,
        busNumber: route.code,
        departureBusStop: firstStop
          ? { "@type": "BusStop", name: firstStop.name }
          : undefined,
        arrivalBusStop: lastStop
          ? { "@type": "BusStop", name: lastStop.name }
          : undefined,
        provider: company
          ? { "@type": "Organization", name: company.name }
          : undefined,
        offers: {
          "@type": "Offer",
          price: route.fare.toFixed(2),
          priceCurrency: "PEN",
        },
      };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `Rutas en ${city.name}`,
        item: `${SITE_URL}/rutas/${city.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: route.code,
        item: `${SITE_URL}/rutas/${city.slug}/${route.slug}`,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const graph = [tripSchema, breadcrumbSchema, faqSchema];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

type CompanyJsonLdProps = {
  company: Company;
  averageStars: number;
  ratingsCount: number;
};

export function CompanyJsonLd({
  company,
  averageStars,
  ratingsCount,
}: CompanyJsonLdProps) {
  const organizationSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: `${SITE_URL}/empresas/${company.slug}`,
    telephone: company.phone,
    areaServed: "Región Puno, Perú",
  };

  if (ratingsCount > 0 && averageStars > 0) {
    organizationSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: averageStars.toFixed(1),
      reviewCount: ratingsCount,
      bestRating: "5",
      worstRating: "1",
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
    />
  );
}
