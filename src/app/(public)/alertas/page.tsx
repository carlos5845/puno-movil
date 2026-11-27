import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";

export default function AlertasPublicPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <EmptyState
        title="Módulo en construcción — Agente M3"
        description="Tablero público de alertas viales, bloqueos, paros y estado de carreteras en la región Puno."
        action={
          <Link
            href="/"
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Volver al inicio
          </Link>
        }
      />
    </div>
  );
}
