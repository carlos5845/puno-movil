import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { decodeSafeTripToken, SafeTripView } from "@/features/passenger";
import {
  getCompanies,
  getDriverById,
  getIncidents,
  getRouteById,
  getVehicleByCode,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Viaje seguro compartido",
  robots: {
    index: false,
    follow: false,
  },
};

type ViajePageProps = {
  params: Promise<{ token: string }>;
};

async function ViajeContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = decodeSafeTripToken(token);

  if (!payload) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          title="Enlace de viaje seguro inválido"
          description="El enlace está incompleto o vencido. Pide a tu familiar que comparta un nuevo enlace desde PunoMóvil."
          action={
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              Ir a PunoMóvil
            </Link>
          }
        />
      </div>
    );
  }

  const vehicle = await getVehicleByCode(payload.v);
  if (!vehicle) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          title="Unidad no encontrada"
          description={`No encontramos la unidad "${payload.v}" en el registro regional.`}
          action={
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              Volver al inicio
            </Link>
          }
        />
      </div>
    );
  }

  const [route, driver, companies, incidents] = await Promise.all([
    getRouteById(vehicle.routeId),
    getDriverById(vehicle.driverId),
    getCompanies(),
    getIncidents(),
  ]);

  if (!route) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          title="Ruta no disponible"
          description="No se pudo cargar el recorrido de esta unidad."
        />
      </div>
    );
  }

  const company = companies.find((c) => c.id === vehicle.companyId) ?? null;

  return (
    <SafeTripView
      vehicle={vehicle}
      route={route}
      driver={driver}
      company={company}
      incidents={incidents}
      startedAt={payload.t}
    />
  );
}

export default function ViajeSeguroPage({ params }: ViajePageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-6">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-[420px] w-full rounded-xl" />
        </div>
      }
    >
      <ViajeContent params={params} />
    </Suspense>
  );
}
