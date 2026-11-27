"use client";

import { cn } from "@/lib/utils";
import type { RealtimeMode } from "./useLiveIncidents";

type LiveIndicatorProps = {
  connected: boolean;
  mode: RealtimeMode;
  className?: string;
};

export function LiveIndicator({
  connected,
  mode,
  className,
}: LiveIndicatorProps) {
  const isLiveSupabase = mode === "supabase" && connected;

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        isLiveSupabase
          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
          : "border-slate-300 bg-slate-100 text-slate-700",
        className,
      )}
    >
      <span className="relative flex size-2" aria-hidden="true">
        {isLiveSupabase ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
        ) : null}
        <span
          className={cn(
            "relative inline-flex size-2 rounded-full",
            isLiveSupabase ? "bg-emerald-600" : "bg-slate-400",
          )}
        />
      </span>
      <span>{isLiveSupabase ? "En vivo" : "Local"}</span>
    </span>
  );
}
