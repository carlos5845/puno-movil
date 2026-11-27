import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

type CiudadRoutesPageProps = {
  params: Promise<{ ciudad: string }>;
};

async function CiudadPlaceholder({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}) {
  const { ciudad } = await params;

  return (
    <EmptyState
      title="Módulo en construcción — Agente M3"
      description={`Directorio público SEO de rutas para la ciudad de "${ciudad}".`}
      action={
        <Link
          href="/"
          className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Volver al inicio
        </Link>
      }
    />
  );
}

export default function CiudadRoutesPage({ params }: CiudadRoutesPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
        <CiudadPlaceholder params={params} />
      </Suspense>
    </div>
  );
}
