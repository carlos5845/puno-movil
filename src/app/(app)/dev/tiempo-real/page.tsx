import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { DevRealtimeView } from "@/features/realtime/DevRealtimeView";
import { getIncidents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dev · IA y Tiempo Real (M6)",
  robots: {
    index: false,
    follow: false,
  },
};

async function DevRealtimeContent() {
  const incidents = await getIncidents();
  return <DevRealtimeView initialIncidents={incidents} />;
}

export default function DevTiempoRealPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[60vh] w-full rounded-xl" />}>
      <DevRealtimeContent />
    </Suspense>
  );
}
