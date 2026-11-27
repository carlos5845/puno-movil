import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { DevQrView } from "@/features/passenger/DevQrView";
import { getDrivers, getRoutes, getVehicles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dev · QR imprimibles de demo",
  robots: {
    index: false,
    follow: false,
  },
};

const FEATURED_CODES = [
  "PUN-L12-034",
  "JUL-L07-102",
  "PUN-INT-301",
  "PUN-LAC-011",
];

async function DevQrContent() {
  const [vehicles, routes, drivers] = await Promise.all([
    getVehicles(),
    getRoutes(),
    getDrivers(),
  ]);

  const routeById = new Map(routes.map((r) => [r.id, r]));
  const driverById = new Map(drivers.map((d) => [d.id, d]));

  const selected = FEATURED_CODES.map((code) =>
    vehicles.find((v) => v.code === code),
  ).filter((v): v is NonNullable<typeof v> => Boolean(v));

  const list = (selected.length > 0 ? selected : vehicles.slice(0, 4)).map(
    (vehicle) => ({
      vehicle,
      route: routeById.get(vehicle.routeId) ?? null,
      driverName: driverById.get(vehicle.driverId)?.name ?? "Conductor",
    }),
  );

  return <DevQrView units={list} />;
}

export default function DevQrPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[60vh] w-full rounded-xl" />}>
      <DevQrContent />
    </Suspense>
  );
}
