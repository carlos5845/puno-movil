import { Suspense } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

type EmpresaDetailPageProps = {
  params: Promise<{ slug: string }>;
};

async function EmpresaPlaceholder({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <EmptyState
      title="Módulo en construcción — Agente M3"
      description={`Perfil público SEO de la empresa "${slug}" con rutas operadas y reputación referencial.`}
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

export default function EmpresaDetailPage({ params }: EmpresaDetailPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
        <EmpresaPlaceholder params={params} />
      </Suspense>
    </div>
  );
}
