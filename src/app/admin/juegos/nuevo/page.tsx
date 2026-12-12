import type { Metadata } from "next";
import { NewGameView } from "./new-game-view";

export const metadata: Metadata = { title: "Nuevo juego · Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function NewGamePage() {
  return <NewGameView />;
}
