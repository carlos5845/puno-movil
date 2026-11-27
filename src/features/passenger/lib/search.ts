import { distance as turfDistance, point } from "@turf/turf";
import type { Route, Stop } from "@/lib/types";

export type RouteSearchLeg = {
  route: Route;
  boardStop: Stop;
  alightStop: Stop;
  stopsCount: number;
};

export type RouteSearchResult = {
  id: string;
  kind: "directa" | "transbordo";
  legs: RouteSearchLeg[];
  totalFare: number;
  totalStops: number;
  transferWalkMeters?: number;
};

const DIRECT_PROXIMITY_METERS = 400;
const TRANSFER_PROXIMITY_METERS = 300;

function metersBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  return turfDistance(point([a.lng, a.lat]), point([b.lng, b.lat]), {
    units: "meters",
  });
}

export function findNearestStop(
  lat: number,
  lng: number,
  stops: Stop[],
): Stop | null {
  let nearest: Stop | null = null;
  let bestDist = Infinity;

  for (const stop of stops) {
    const dist = metersBetween({ lat, lng }, stop);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = stop;
    }
  }
  return nearest;
}

function findMatchingStopOnRoute(
  target: Stop,
  route: Route,
  maxMeters: number,
): Stop | null {
  const exact = route.stops.find((s) => s.id === target.id);
  if (exact) return exact;

  let best: Stop | null = null;
  let bestDist = Infinity;
  for (const candidate of route.stops) {
    const dist = metersBetween(target, candidate);
    if (dist <= maxMeters && dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  return best;
}

/**
 * Busca rutas entre un paradero origen y uno destino:
 * 1. Directas: pasan por ambos paraderos en orden (o a <= 400 m de los elegidos).
 * 2. Con 1 transbordo (si no hay directas): en un paradero compartido o a <= 300 m.
 */
export function findRoutesBetween(
  originStopId: string,
  destinationStopId: string,
  routes: Route[],
): RouteSearchResult[] {
  if (!originStopId || !destinationStopId || originStopId === destinationStopId) {
    return [];
  }

  const allStops = routes.flatMap((r) => r.stops);
  const originStop = allStops.find((s) => s.id === originStopId);
  const destinationStop = allStops.find((s) => s.id === destinationStopId);

  if (!originStop || !destinationStop) {
    return [];
  }

  // 1. Rutas directas
  const directResults: RouteSearchResult[] = [];

  for (const route of routes) {
    const board = findMatchingStopOnRoute(
      originStop,
      route,
      DIRECT_PROXIMITY_METERS,
    );
    const alight = findMatchingStopOnRoute(
      destinationStop,
      route,
      DIRECT_PROXIMITY_METERS,
    );

    if (board && alight && board.id !== alight.id) {
      const stopsCount = Math.abs(alight.order - board.order) + 1;
      directResults.push({
        id: `direct-${route.id}-${board.id}-${alight.id}`,
        kind: "directa",
        legs: [
          {
            route,
            boardStop: board,
            alightStop: alight,
            stopsCount,
          },
        ],
        totalFare: route.fare,
        totalStops: stopsCount,
      });
    }
  }

  if (directResults.length > 0) {
    return directResults.sort(
      (a, b) => a.totalStops - b.totalStops || a.totalFare - b.totalFare,
    );
  }

  // 2. Rutas con 1 transbordo (<= 300 m)
  const transferResults: RouteSearchResult[] = [];
  const seenPairs = new Set<string>();

  for (const routeA of routes) {
    const boardA = findMatchingStopOnRoute(
      originStop,
      routeA,
      DIRECT_PROXIMITY_METERS,
    );
    if (!boardA) continue;

    for (const routeB of routes) {
      if (routeA.id === routeB.id) continue;

      const alightB = findMatchingStopOnRoute(
        destinationStop,
        routeB,
        DIRECT_PROXIMITY_METERS,
      );
      if (!alightB) continue;

      const pairKey = `${routeA.id}->${routeB.id}`;
      if (seenPairs.has(pairKey)) continue;

      let bestTransfer: {
        alightA: Stop;
        boardB: Stop;
        walkMeters: number;
      } | null = null;

      for (const stopA of routeA.stops) {
        if (stopA.id === boardA.id) continue;
        for (const stopB of routeB.stops) {
          if (stopB.id === alightB.id) continue;
          const walkMeters = metersBetween(stopA, stopB);
          if (
            walkMeters <= TRANSFER_PROXIMITY_METERS &&
            (!bestTransfer || walkMeters < bestTransfer.walkMeters)
          ) {
            bestTransfer = {
              alightA: stopA,
              boardB: stopB,
              walkMeters: Math.round(walkMeters),
            };
          }
        }
      }

      if (bestTransfer) {
        seenPairs.add(pairKey);
        const stopsA = Math.abs(bestTransfer.alightA.order - boardA.order) + 1;
        const stopsB = Math.abs(alightB.order - bestTransfer.boardB.order) + 1;

        transferResults.push({
          id: `transfer-${routeA.id}-${routeB.id}`,
          kind: "transbordo",
          legs: [
            {
              route: routeA,
              boardStop: boardA,
              alightStop: bestTransfer.alightA,
              stopsCount: stopsA,
            },
            {
              route: routeB,
              boardStop: bestTransfer.boardB,
              alightStop: alightB,
              stopsCount: stopsB,
            },
          ],
          totalFare: Number((routeA.fare + routeB.fare).toFixed(2)),
          totalStops: stopsA + stopsB,
          transferWalkMeters: bestTransfer.walkMeters,
        });
      }
    }
  }

  return transferResults
    .sort((a, b) => a.totalStops - b.totalStops || a.totalFare - b.totalFare)
    .slice(0, 5);
}
