import type { Metadata } from "next";
import { NewGameView } from "./new-game-view";

export const metadata: Metadata = { title: "Nuevo juego · Administración" };

export default function NewGamePage() {
  return <NewGameView />;
}
