import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { UsersView } from "./users-view";

export const metadata: Metadata = { title: "Usuarios · Administración" };

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando usuarios…" />}>
      <UsersView />
    </Suspense>
  );
}
