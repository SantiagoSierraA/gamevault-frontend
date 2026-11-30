import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { OrdersView } from "./orders-view";

export const metadata: Metadata = { title: "Mis compras" };

export default function OrdersPage() {
  return (
    <Suspense fallback={<LoadingState label="Cargando tus compras…" />}>
      <OrdersView />
    </Suspense>
  );
}
