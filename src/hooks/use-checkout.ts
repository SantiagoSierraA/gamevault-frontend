"use client";

import { useCallback, useRef, useState } from "react";
import { useCart } from "@/hooks/use-cart";
import { toAppError, type AppError } from "@/lib/errors";
import { createIdempotencyKey } from "@/lib/idempotency";
import { getServices } from "@/services";
import { EMPTY_CART, type Cart } from "@/types/cart";
import type { OrderDetail } from "@/types/order";

export type CheckoutStatus = "idle" | "processing" | "error" | "done";

/** Errores tras los cuales el resultado es incierto: se reintenta con la MISMA clave. */
function isUncertain(error: AppError): boolean {
  return error.kind === "network" || error.kind === "timeout" || error.status >= 500;
}

const cartSignature = (cart: Cart) => cart.items.map((item) => item.gameId).join(",");

/**
 * Confirmación simulada de compra. La interfaz solo evita envíos repetidos y conserva la clave
 * de idempotencia por intento; precios, propiedad, disponibilidad e idempotencia real las
 * garantiza el servidor.
 */
export function useCheckout() {
  const { refresh, replaceCart } = useCart();
  const [status, setStatus] = useState<CheckoutStatus>("idle");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const inFlight = useRef(false);
  const attempt = useRef<{ key: string; signature: string } | null>(null);

  const confirm = useCallback(
    async (cart: Cart) => {
      if (inFlight.current) return; // Doble clic o Enter repetido: se ignora.
      inFlight.current = true;
      const signature = cartSignature(cart);
      if (!attempt.current || attempt.current.signature !== signature) {
        attempt.current = { key: createIdempotencyKey(), signature };
      }
      setStatus("processing");
      setError(null);
      try {
        const created = await getServices().orders.checkout(attempt.current.key);
        attempt.current = null;
        setOrder(created);
        setStatus("done");
        // El servidor vacía el carrito al confirmar la compra.
        replaceCart(EMPTY_CART);
      } catch (caught) {
        const appError = toAppError(caught);
        setError(appError);
        setStatus("error");
        if (!isUncertain(appError)) {
          // Rechazo definitivo (409, 422...): el próximo intento será una compra nueva.
          attempt.current = null;
          void refresh();
        }
      } finally {
        inFlight.current = false;
      }
    },
    [refresh, replaceCart],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setOrder(null);
  }, []);

  return { status, order, error, confirm, reset, retrySafe: error !== null && isUncertain(error) };
}
