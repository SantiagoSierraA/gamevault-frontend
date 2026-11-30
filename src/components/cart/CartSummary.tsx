import type { ReactNode } from "react";
import { formatPrice, pluralize } from "@/lib/format";
import type { Cart } from "@/types/cart";

interface CartSummaryProps {
  cart: Cart;
  /** Acciones al pie del resumen (iniciar sesión, confirmar compra...). */
  children?: ReactNode;
  title?: string;
}

/**
 * Resumen de montos tal como los calcula el servidor: subtotal (precios base), descuentos de
 * ofertas vigentes y total. La interfaz no suma ni redondea nada por su cuenta.
 */
export function CartSummary({ cart, children, title = "Resumen" }: CartSummaryProps) {
  const hasDiscount = Number(cart.discountTotal) > 0;
  return (
    <section aria-labelledby="resumen-carrito" className="surface flex flex-col gap-5 p-5 sm:p-6">
      <h2 id="resumen-carrito" className="text-lg font-semibold">
        {title}
      </h2>
      <dl className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-fog-300">Subtotal ({pluralize(cart.items.length, "juego", "juegos")})</dt>
          <dd className="font-medium text-fog-100">{formatPrice(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-fog-300">Descuentos por ofertas</dt>
          <dd className={hasDiscount ? "font-medium text-success-300" : "text-fog-300"}>
            {hasDiscount ? `−${formatPrice(cart.discountTotal)}` : formatPrice(0)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-night-600/70 pt-3">
          <dt className="text-base font-semibold text-fog-50">Total</dt>
          <dd className="font-display text-2xl font-semibold text-fog-50">{formatPrice(cart.total)}</dd>
        </div>
      </dl>
      <p className="text-xs text-fog-400">
        Montos calculados por el servidor con las ofertas vigentes. Se vuelven a validar al confirmar la compra.
      </p>
      {children}
    </section>
  );
}
