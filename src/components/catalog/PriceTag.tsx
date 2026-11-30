import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";

interface PriceTagProps {
  basePrice: string;
  finalPrice: string;
  discountPercent: number;
  hasActiveOffer: boolean;
  size?: "md" | "lg";
  className?: string;
}

/**
 * Muestra el precio tal como lo entrega el servidor (final_price ya incluye la oferta vigente).
 * No recalcula descuentos: si hay oferta, solo presenta ambos valores informados.
 */
export function PriceTag({ basePrice, finalPrice, discountPercent, hasActiveOffer, size = "md", className }: PriceTagProps) {
  const onOffer = hasActiveOffer && discountPercent > 0;
  const accessibleLabel = onOffer
    ? `Precio con ${discountPercent}% de descuento: ${formatPrice(finalPrice)}. Precio normal: ${formatPrice(basePrice)}.`
    : `Precio: ${formatPrice(finalPrice)}.`;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className="sr-only">{accessibleLabel}</span>
      <span aria-hidden="true" className="contents">
        {onOffer ? (
          <span className="rounded-md bg-success-500/15 px-1.5 py-0.5 text-xs font-bold text-success-300">
            −{discountPercent}%
          </span>
        ) : null}
        <span className={cn("font-display font-semibold text-fog-50", size === "lg" ? "text-3xl" : "text-lg")}>
          {formatPrice(finalPrice)}
        </span>
        {onOffer ? (
          <span className={cn("text-fog-400 line-through", size === "lg" ? "text-base" : "text-sm")}>
            {formatPrice(basePrice)}
          </span>
        ) : null}
      </span>
    </div>
  );
}
