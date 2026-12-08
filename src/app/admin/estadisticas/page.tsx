import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { StatsView } from "./stats-view";

export const metadata: Metadata = { title: "Estadísticas · Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function AdminStatsPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando estadísticas…" />}>
      <StatsView />
    </Suspense>
  );
}
