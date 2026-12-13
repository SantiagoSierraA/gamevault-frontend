import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { OrdersView } from "./orders-view";

export const metadata: Metadata = { title: "Mis compras" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function OrdersPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando tus compras…" />}>
      <OrdersView />
    </Suspense>
  );
}
