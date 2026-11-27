import Link from "next/link";
import { BusFront, MapPin, ShieldAlert } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { RoleSwitcher } from "./RoleSwitcher";

type AppHeaderProps = {
  showRoleSwitcher?: boolean;
};

export function AppHeader({ showRoleSwitcher = false }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <BusFront className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold">{APP_NAME}</span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Región Puno
            </span>
          </span>
        </Link>

        {showRoleSwitcher ? (
          <RoleSwitcher />
        ) : (
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-2 text-sm font-medium sm:gap-4"
          >
            <Link
              href="/rutas/puno"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <MapPin className="size-4" aria-hidden="true" />
              <span>Rutas</span>
            </Link>
            <Link
              href="/alertas"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ShieldAlert className="size-4 text-amber-600" aria-hidden="true" />
              <span>Alertas</span>
            </Link>
            <Link
              href="/pasajero"
              className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground transition-opacity hover:opacity-90"
            >
              Entrar a la app
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
