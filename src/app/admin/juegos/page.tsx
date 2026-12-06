import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { AdminGamesView } from "./games-view";

export const metadata: Metadata = { title: "Juegos · Administración" };

export default function AdminGamesPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando juegos…" />}>
      <AdminGamesView />
    </Suspense>
  );
}
