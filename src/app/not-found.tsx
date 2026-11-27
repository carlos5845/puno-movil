import Link from "next/link";
import { BusFront, Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <div className="mx-auto max-w-md space-y-5 rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Compass className="size-7" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Error 404 · PunoMóvil
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Ruta o página no encontrada
          </h1>
          <p className="text-sm text-muted-foreground">
            La dirección que buscas no existe o fue movida. Puedes volver al
            inicio o abrir el mapa regional en vivo.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Home className="size-4" aria-hidden="true" />
            Ir al inicio
          </Link>
          <Link
            href="/pasajero"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <BusFront className="size-4 text-primary" aria-hidden="true" />
            Mapa en vivo
          </Link>
        </div>
      </div>
    </div>
  );
}
