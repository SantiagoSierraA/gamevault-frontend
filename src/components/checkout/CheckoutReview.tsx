"use client";

import { useEffect, useRef } from "react";
import { CartSummary } from "@/components/cart/CartSummary";
import { PriceTag } from "@/components/catalog/PriceTag";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ArrowLeftIcon, LockIcon } from "@/components/ui/icons";
import { getUserMessage, type AppError } from "@/lib/errors";
import type { Cart } from "@/types/cart";

interface CheckoutReviewProps {
  cart: Cart;
  processing: boolean;
  error: AppError | null;
  /** El último error dejó el resultado incierto: reintentar es seguro (misma clave). */
  retrySafe: boolean;
  onConfirm: () => void;
  onBack: () => void;
}

/** Revisión previa a la compra simulada: qué se compra, cuánto informa el servidor y confirmación. */
export function CheckoutReview({ cart, processing, error, retrySafe, onConfirm, onBack }: CheckoutReviewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <section aria-labelledby="revision-compra" className="flex flex-col gap-4">
        <h2 id="revision-compra" ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          Revisa tu compra
        </h2>
        <p className="text-sm text-fog-300">
          Confirma los juegos antes de pagar. Al confirmar, se agregarán a tu biblioteca.
        </p>
        <ul className="surface divide-y divide-night-600/60" aria-label="Juegos a comprar">
          {cart.items.map((item) => (
            <li key={item.gameId} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
              <span className="font-semibold text-fog-50">{item.title}</span>
              <PriceTag
                basePrice={item.basePrice}
                finalPrice={item.finalPrice}
                discountPercent={item.discountPercent}
                hasActiveOffer={item.hasActiveOffer}
              />
            </li>
          ))}
        </ul>
        <Button variant="ghost" onClick={onBack} disabled={processing} icon={<ArrowLeftIcon className="size-4" />} className="self-start">
          Volver al carrito
        </Button>
      </section>

      <CartSummary cart={cart} title="Total a pagar">
        <Alert tone="info" title="Compra simulada">
          Es un proyecto académico: no se realiza ningún cobro ni se piden datos de pago.
        </Alert>
        {error ? (
          <Alert tone="error" title={retrySafe ? "No pudimos confirmar la compra" : "El servidor rechazó la compra"}>
            {getUserMessage(error)}{" "}
            {retrySafe
              ? "Puedes reintentar sin riesgo: si la compra ya se registró, no se cobrará dos veces."
              : "Revisa tu carrito y vuelve a intentarlo."}
          </Alert>
        ) : null}
        <Button
          size="lg"
          fullWidth
          onClick={onConfirm}
          loading={processing}
          loadingText="Procesando compra…"
          icon={<LockIcon className="size-5" />}
        >
          {error && retrySafe ? "Reintentar compra" : "Confirmar compra"}
        </Button>
        {processing ? (
          <p role="status" className="text-center text-xs text-fog-300">
            Estamos confirmando tu compra. No cierres ni recargues la página.
          </p>
        ) : null}
      </CartSummary>
    </div>
  );
}
