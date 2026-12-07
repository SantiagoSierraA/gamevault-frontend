import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { StatsView } from "./stats-view";

export const metadata: Metadata = { title: "Estadísticas · Administración" };

export default function AdminStatsPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando estadísticas…" />}>
      <StatsView />
    </Suspense>
  );
}
