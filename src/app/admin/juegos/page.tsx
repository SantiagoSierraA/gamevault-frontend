import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { AdminGamesView } from "./games-view";

export const metadata: Metadata = { title: "Juegos · Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function AdminGamesPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando juegos…" />}>
      <AdminGamesView />
    </Suspense>
  );
}
