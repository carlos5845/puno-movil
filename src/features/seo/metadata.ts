import type { Metadata } from "next";
import { APP_NAME, TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { City, Company, Route } from "@/lib/types";

function truncateDescription(text: string, maxLen = 155): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildCityMetadata(city: City, routesCount: number): Metadata {
  const title = `Transporte público en ${city.name}: rutas, paraderos y tarifas`;
  const description = truncateDescription(
    `Consulta ${routesCount} rutas de transporte público en ${city.name} (Puno): recorridos, paraderos, tarifas referenciales y estado de las vías en ${APP_NAME}.`,
  );
  const canonical = `/rutas/${city.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      locale: "es_PE",
      siteName: APP_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildRouteMetadata(route: Route, city: City): Metadata {
  const firstStop = route.stops[0]?.name ?? city.name;
  const lastStop =
    route.stops[route.stops.length - 1]?.name ?? `destino en ${city.name}`;
  const title = `${route.code} ${city.name}: paraderos, horario y tarifa`;
  const rawDescription = `${route.code} de ${city.name} (${TRANSPORT_TYPE_LABELS[route.type].toLowerCase()}): de ${firstStop} a ${lastStop}. ${route.stops.length} paraderos, pasaje S/ ${route.fare.toFixed(2)}, pasa cada ${route.frequencyMin} min.`;
  const description = truncateDescription(rawDescription, 155);
  const canonical = `/rutas/${city.slug}/${route.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      locale: "es_PE",
      siteName: APP_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function buildCompanyMetadata(
  company: Company,
  averageStars: number,
  routesCount: number,
): Metadata {
  const title = `${company.name}: rutas y calificación`;
  const ratingText =
    averageStars > 0
      ? `Calificación promedio ${averageStars.toFixed(1)}/5.`
      : "Sin calificaciones aún.";
  const description = truncateDescription(
    `Reputación y ${routesCount} rutas operadas por ${company.name} en la región Puno. ${ratingText} Datos referenciales en ${APP_NAME}.`,
  );
  const canonical = `/empresas/${company.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      locale: "es_PE",
      siteName: APP_NAME,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export function buildAlertsMetadata(activeCount: number): Metadata {
  const title = "Estado de las vías en la región Puno — Alertas y bloqueos";
  const description = truncateDescription(
    `Semáforo vial en vivo para Puno, Juliaca, Ilave y Desaguadero. ${activeCount} incidentes activos reportados por conductores y usuarios en ${APP_NAME}.`,
  );
  const canonical = "/alertas";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      locale: "es_PE",
      siteName: APP_NAME,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}
