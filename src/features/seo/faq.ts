import type { City, Route } from "@/lib/types";

export type FaqItem = {
  question: string;
  answer: string;
};

export function buildRouteFaqs(route: Route, city: City): FaqItem[] {
  const firstStop = route.stops[0]?.name ?? `el inicio de ruta en ${city.name}`;
  const lastStop =
    route.stops[route.stops.length - 1]?.name ?? `el paradero final`;
  const middleStops = route.stops
    .slice(1, 4)
    .map((s) => s.name)
    .join(", ");

  const isLacustre = route.type === "lacustre";
  const unitNoun = isLacustre ? "embarcación" : "unidad";

  return [
    {
      question: `¿Cuánto cuesta ${route.code} en ${city.name}?`,
      answer: `El pasaje referencial de ${route.name} es de S/ ${route.fare.toFixed(2)}.`,
    },
    {
      question: `¿Cada cuánto pasa la ${unitNoun} de ${route.code}?`,
      answer: `Tiene una frecuencia aproximada de cada ${route.frequencyMin} minutos dentro de su horario habitual (${route.schedule}).`,
    },
    {
      question: `¿Dónde tomar ${route.code} en ${city.name}?`,
      answer: middleStops
        ? `Puedes abordar desde ${firstStop}, pasando por ${middleStops}, hasta llegar a ${lastStop} (${route.stops.length} paraderos registrados).`
        : `El recorrido conecta ${firstStop} con ${lastStop} a lo largo de ${route.stops.length} paraderos registrados.`,
    },
    {
      question: `¿A qué hora empieza y termina el servicio de ${route.code}?`,
      answer: `El horario referencial de operación es ${route.schedule}.`,
    },
  ];
}
