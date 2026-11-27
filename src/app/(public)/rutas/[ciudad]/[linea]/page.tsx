import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

type LineaDetailPageProps = {
  params: Promise<{ ciudad: string; linea: string }>;
};

async function LineaPlaceholder({
  params,
}: {
  params: Promise<{ ciudad: string; linea: string }>;
}) {
  const { ciudad, linea } = await params;

  return (
    <EmptyState
      title="Módulo en construcción — Agente M3"
      description={`Detalle público SEO de la ruta "${linea}" en "${ciudad}" (paraderos, mapa, tarifa y frecuencia).`}
      action={
        <Link
          href={`/rutas/${ciudad}`}
          className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Ver rutas de {ciudad}
        </Link>
      }
    />
  );
}

export default function LineaDetailPage({ params }: LineaDetailPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
        <LineaPlaceholder params={params} />
      </Suspense>
    </div>
  );
}
