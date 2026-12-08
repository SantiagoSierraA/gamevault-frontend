import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { OrderDetailView } from "./order-detail-view";

export const metadata: Metadata = { title: "Detalle del pedido" };

/** `[id]` recibe el código del pedido (GV-YYYYMMDD-XXXXXXXX), como `GET /orders/{order_code}`. */
// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando pedido…" />}>
      <OrderDetailView />
    </Suspense>
  );
}
