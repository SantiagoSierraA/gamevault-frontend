import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { GameDetailView } from "./game-detail-view";

export const metadata: Metadata = {
  title: "Detalle del videojuego",
};

/** `[id]` recibe el slug del juego: el backend identifica el detalle por `GET /games/{slug}`. */
export default function GameDetailPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando juego…" className="flex-1" />}>
      <GameDetailView />
    </Suspense>
  );
}
