/**
 * Carrito (Módulo 3). Todos los montos son strings decimales calculados por el servidor
 * (`subtotal` = suma de precios base, `total` = suma de precios finales con ofertas vigentes).
 * La interfaz solo los muestra.
 */

export interface CartItem {
  gameId: number;
  title: string;
  slug: string;
  basePrice: string;
  finalPrice: string;
  discountPercent: number;
  hasActiveOffer: boolean;
}

export interface Cart {
  items: CartItem[];
  subtotal: string;
  discountTotal: string;
  total: string;
}

export const EMPTY_CART: Cart = { items: [], subtotal: "0.00", discountTotal: "0.00", total: "0.00" };
