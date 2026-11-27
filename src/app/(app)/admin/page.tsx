import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminDashboard } from "@/features/admin";
import {
  getCities,
  getCompanies,
  getCompanyStats,
  getDrivers,
  getDriverStats,
  getIncidents,
  getLostItems,
  getRatings,
  getReports,
  getRoutes,
  getVehicles,
  isUsingSupabase,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Admin — Panel de monitoreo y analítica",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminContent() {
  const [
    cities,
    companies,
    routes,
    vehicles,
    drivers,
    ratings,
    reports,
    lostItems,
    incidents,
    driverStats,
    companyStats,
  ] = await Promise.all([
    getCities(),
    getCompanies(),
    getRoutes(),
    getVehicles(),
    getDrivers(),
    getRatings(),
    getReports(),
    getLostItems(),
    getIncidents(),
    getDriverStats(),
    getCompanyStats(),
  ]);

  return (
    <AdminDashboard
      cities={cities}
      companies={companies}
      routes={routes}
      vehicles={vehicles}
      drivers={drivers}
      ratings={ratings}
      initialReports={reports}
      initialLostItems={lostItems}
      initialIncidents={incidents}
      driverStats={driverStats}
      companyStats={companyStats}
      usingSupabase={isUsingSupabase()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton className="h-[480px] w-full rounded-xl" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
