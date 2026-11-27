"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { RegionMapProps } from "./types";

const RegionMapClient = dynamic(() => import("./RegionMapClient"), {
  ssr: false,
  loading: () => (
    <Skeleton className="h-[460px] w-full rounded-xl" aria-label="Cargando mapa regional" />
  ),
});

export function RegionMap(props: RegionMapProps) {
  return <RegionMapClient {...props} />;
}
