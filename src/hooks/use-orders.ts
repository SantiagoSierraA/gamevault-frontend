"use client";

import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/hooks/use-session";
import { getServices } from "@/services";

/** Lecturas de compras. Se consultan por cuenta: cambiar de sesión vuelve a pedir los datos. */

export function useOrders(page: number, size: number) {
  const { user } = useSession();
  return useResource(user ? `orders:${user.id}:${page}:${size}` : null, (signal) =>
    getServices().orders.listOrders(page, size, signal),
  );
}

export function useOrder(orderCode: string) {
  const { user } = useSession();
  return useResource(user ? `order:${user.id}:${orderCode}` : null, (signal) =>
    getServices().orders.getOrder(orderCode, signal),
  );
}
