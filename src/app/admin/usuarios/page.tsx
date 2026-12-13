import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { UsersView } from "./users-view";

export const metadata: Metadata = { title: "Usuarios · Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando usuarios…" />}>
      <UsersView />
    </Suspense>
  );
}
