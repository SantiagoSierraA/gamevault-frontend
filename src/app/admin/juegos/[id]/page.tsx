import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { EditGameView } from "./edit-game-view";

export const metadata: Metadata = { title: "Editar juego · Administración" };

export default function EditGamePage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando juego…" />}>
      <EditGameView />
    </Suspense>
  );
}
