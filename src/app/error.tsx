"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <div className="mx-auto max-w-md space-y-5 rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
            PunoMóvil
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Ocurrió un inconveniente temporal
          </h1>
          <p className="text-sm text-muted-foreground">
            No pudimos cargar esta vista en este momento. Intenta recargar o
            regresa a la página principal.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => reset()}
            className="min-h-11 gap-2"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reintentar
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <Home className="size-4 text-primary" aria-hidden="true" />
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
