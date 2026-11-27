import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { DriverView } from "@/features/driver";
import {
  getDrivers,
  getIncidents,
  getLostItems,
  getRatings,
  getRoutes,
  getVehicles,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Conductor — Reporte de incidentes y objetos olvidados",
  robots: {
    index: false,
    follow: false,
  },
};

async function ConductorContent() {
  const [routes, vehicles, drivers, ratings, incidents, lostItems] =
    await Promise.all([
      getRoutes(),
      getVehicles(),
      getDrivers(),
      getRatings(),
      getIncidents(),
      getLostItems(),
    ]);

  return (
    <DriverView
      routes={routes}
      vehicles={vehicles}
      drivers={drivers}
      ratings={ratings}
      initialIncidents={incidents}
      initialLostItems={lostItems}
    />
  );
}

export default function ConductorPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[70vh] w-full rounded-xl" />}>
      <ConductorContent />
    </Suspense>
  );
}
