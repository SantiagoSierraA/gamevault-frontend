import { cartTokenStore } from "@/lib/cart-token";
import { httpRequest, type HttpMethod } from "@/lib/http";
import type { CartService } from "@/services/cart/cart.service";
import type { Cart } from "@/types/cart";

/** Adaptador api del carrito (FastAPI `/cart`). */

interface CartItemDto {
  game_id: number;
  title: string;
  slug: string;
  base_price: string | number;
  final_price: string | number;
  discount_percent: number;
  has_active_offer: boolean;
}

interface CartDto {
  items: CartItemDto[];
  subtotal: string | number;
  discount_total: string | number;
  total: string | number;
  cart_token: string | null;
}

export function mapCart(dto: CartDto): Cart {
  return {
    items: dto.items.map((item) => ({
      gameId: item.game_id,
      title: item.title,
      slug: item.slug,
      basePrice: String(item.base_price),
      finalPrice: String(item.final_price),
      discountPercent: item.discount_percent,
      hasActiveOffer: item.has_active_offer,
    })),
    subtotal: String(dto.subtotal),
    discountTotal: String(dto.discount_total),
    total: String(dto.total),
  };
}

function cartHeaders(): Record<string, string> {
  const token = cartTokenStore.get();
  return token ? { "X-Cart-Token": token } : {};
}

async function cartRequest(path: string, method: HttpMethod, body?: unknown, signal?: AbortSignal): Promise<Cart> {
  const { data } = await httpRequest<CartDto>(path, {
    method,
    body,
    signal,
    auth: "optional",
    headers: cartHeaders(),
  });
  // Un invitado recibe un token nuevo la primera vez (o si el anterior ya no existía): se guarda.
  if (data.cart_token) cartTokenStore.set(data.cart_token);
  return mapCart(data);
}

export const apiCartService: CartService = {
  getCart: (signal) => cartRequest("/cart", "GET", undefined, signal),

  addItem: (gameId) => cartRequest("/cart/items", "POST", { game_id: gameId }),

  removeItem: (gameId) => cartRequest(`/cart/items/${gameId}`, "DELETE"),

  async clear() {
    await httpRequest<void>("/cart", { method: "DELETE", auth: "optional", headers: cartHeaders() });
  },

  async merge() {
    const { data } = await httpRequest<CartDto>("/cart/merge", {
      method: "POST",
      auth: "required",
      headers: cartHeaders(),
    });
    // El carrito de invitado ya se fusionó (o no existía): su token deja de servir.
    cartTokenStore.clear();
    return mapCart(data);
  },
};
