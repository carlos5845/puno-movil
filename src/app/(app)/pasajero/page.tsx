import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { PassengerView } from "@/features/passenger";
import {
  getCities,
  getCompanies,
  getDrivers,
  getIncidents,
  getRatings,
  getRoutes,
  getVehicles,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Pasajero — Rutas en vivo y escaneo QR",
  robots: {
    index: false,
    follow: false,
  },
};

async function PasajeroContent() {
  const [cities, routes, vehicles, drivers, companies, ratings, incidents] =
    await Promise.all([
      getCities(),
      getRoutes(),
      getVehicles(),
      getDrivers(),
      getCompanies(),
      getRatings(),
      getIncidents(),
    ]);

  return (
    <PassengerView
      cities={cities}
      routes={routes}
      vehicles={vehicles}
      drivers={drivers}
      companies={companies}
      ratings={ratings}
      initialIncidents={incidents}
    />
  );
}

export default function PasajeroPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[75vh] w-full rounded-xl" />}>
      <PasajeroContent />
    </Suspense>
  );
}
