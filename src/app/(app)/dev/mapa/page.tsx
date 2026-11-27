import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { DevMapView } from "@/features/map/DevMapView";
import { getIncidents, getRoutes, getVehicles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dev · Mapa y Monitoreo (M1)",
  robots: {
    index: false,
    follow: false,
  },
};

async function DevMapaContent() {
  const [routes, vehicles, incidents] = await Promise.all([
    getRoutes(),
    getVehicles(),
    getIncidents(),
  ]);

  return (
    <DevMapView routes={routes} vehicles={vehicles} incidents={incidents} />
  );
}

export default function DevMapaPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] w-full rounded-xl" />}>
      <DevMapaContent />
    </Suspense>
  );
}
