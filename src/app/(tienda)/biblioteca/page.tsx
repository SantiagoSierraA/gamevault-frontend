import type { Metadata } from "next";
import { LibraryView } from "./library-view";

export const metadata: Metadata = { title: "Mi biblioteca" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function LibraryPage() {
  return <LibraryView />;
}
