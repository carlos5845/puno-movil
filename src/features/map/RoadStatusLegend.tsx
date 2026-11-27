import { ROAD_STATUS_LABELS } from "@/lib/constants";
import type { Incident, RoadStatus, Route } from "@/lib/types";
import { cn } from "@/lib/utils";
import { computeRoadStatus } from "./geo";

type RoadStatusLegendProps = {
  routes: Route[];
  incidents: Incident[];
  className?: string;
};

const ITEMS: { status: RoadStatus; dotClass: string; badgeClass: string }[] = [
  {
    status: "libre",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
  {
    status: "riesgo",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  {
    status: "bloqueada",
    dotClass: "bg-red-600",
    badgeClass: "bg-red-50 text-red-900 border-red-200",
  },
];

export function RoadStatusLegend({
  routes,
  incidents,
  className,
}: RoadStatusLegendProps) {
  const counts: Record<RoadStatus, number> = {
    libre: 0,
    riesgo: 0,
    bloqueada: 0,
  };

  for (const route of routes) {
    const status = computeRoadStatus(route, incidents);
    counts[status] += 1;
  }

  return (
    <div
      aria-label="Semáforo regional de vías"
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card/95 px-3 py-2 text-xs shadow-xs backdrop-blur",
        className,
      )}
    >
      <span className="font-semibold text-foreground">Estado de vías:</span>
      {ITEMS.map(({ status, dotClass, badgeClass }) => (
        <span
          key={status}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium",
            badgeClass,
          )}
        >
          <span
            className={cn("size-2 rounded-full", dotClass)}
            aria-hidden="true"
          />
          <span>{ROAD_STATUS_LABELS[status]}</span>
          <span className="font-bold">({counts[status]})</span>
        </span>
      ))}
    </div>
  );
}
