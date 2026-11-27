"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bus, ShieldCheck, UserRound } from "lucide-react";
import { ROLE_LABELS, ROLE_ROUTES } from "@/lib/constants";
import { useAppStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLES: { value: Role; icon: typeof UserRound }[] = [
  { value: "pasajero", icon: UserRound },
  { value: "conductor", icon: Bus },
  { value: "admin", icon: ShieldCheck },
];

export function RoleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const role = useAppStore((state) => state.role);
  const setRole = useAppStore((state) => state.setRole);

  useEffect(() => {
    if (pathname.startsWith("/pasajero") && role !== "pasajero") {
      setRole("pasajero");
    } else if (pathname.startsWith("/conductor") && role !== "conductor") {
      setRole("conductor");
    } else if (pathname.startsWith("/admin") && role !== "admin") {
      setRole("admin");
    }
  }, [pathname, role, setRole]);

  function handleSelect(nextRole: Role) {
    setRole(nextRole);
    router.push(ROLE_ROUTES[nextRole]);
  }

  return (
    <nav
      aria-label="Selector de rol"
      className="inline-flex items-center rounded-lg border border-border bg-muted/70 p-1"
    >
      {ROLES.map(({ value, icon: Icon }) => {
        const active = role === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => handleSelect(value)}
            aria-pressed={active}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
            <span>{ROLE_LABELS[value]}</span>
          </button>
        );
      })}
    </nav>
  );
}
