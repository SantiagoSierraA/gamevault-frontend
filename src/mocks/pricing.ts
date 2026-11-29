import { getMockDb } from "@/mocks/db";

/**
 * Precios del SERVIDOR simulado (equivalente a offer_repository del backend). Catálogo, carrito
 * y checkout del modo mock usan estas mismas funciones; la interfaz nunca calcula precios.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Descuento de la oferta vigente (ventanas relativas a la fecha de siembra, como el seed). */
export function activeDiscount(slug: string, now = Date.now()): number {
  const { offers, seededAt } = getMockDb();
  const offer = offers.find((item) => {
    if (item.gameSlug !== slug) return false;
    const startsAt = seededAt + item.startsOffsetDays * DAY_MS;
    const endsAt = seededAt + item.endsOffsetDays * DAY_MS;
    return startsAt <= now && now < endsAt;
  });
  return offer?.discountPercent ?? 0;
}

/** Misma fórmula que compute_effective_price: base − base·pct/100, redondeado a 2 decimales. */
export function effectivePrice(basePrice: string, discountPercent: number): string {
  const baseCents = Math.round(Number(basePrice) * 100);
  const finalCents = Math.round(baseCents - (baseCents * discountPercent) / 100);
  return (finalCents / 100).toFixed(2);
}

/** Suma montos decimales en centavos para evitar errores de coma flotante. */
export function sumAmounts(values: string[]): string {
  const cents = values.reduce((total, value) => total + Math.round(Number(value) * 100), 0);
  return (cents / 100).toFixed(2);
}

export function subtractAmounts(a: string, b: string): string {
  return ((Math.round(Number(a) * 100) - Math.round(Number(b) * 100)) / 100).toFixed(2);
}
