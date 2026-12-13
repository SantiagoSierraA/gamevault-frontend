import { cartTokenStore } from "@/lib/cart-token";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { isForSale } from "@/mocks/games";
import { activeDiscount, effectivePrice, subtractAmounts, sumAmounts } from "@/mocks/pricing";
import { isEmptyScenario, simulateRequest } from "@/mocks/runtime";
import { optionalMockUser, requireMockUser } from "@/mocks/session";
import type { CartService } from "@/services/cart/cart.service";
import type { Cart } from "@/types/cart";

/**
 * Adaptador mock del carrito, con las reglas de cart_service del backend:
 * - Con sesión, el carrito sale de la cuenta y el token de invitado se ignora (salvo en merge).
 * - Leer o quitar nunca crea un carrito; agregar sí, y entrega un token nuevo al invitado.
 * - Agregar un juego repetido no lo duplica; un juego inexistente o inactivo responde 404.
 * - merge pasa los juegos del invitado a la cuenta sin duplicar y elimina el carrito invitado.
 */

function randomToken(): string {
  return `mock-cart.${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

/** Lista de juegos del carrito actual, o null si no existe (sin crearlo). */
function resolveReadonly(): number[] | null {
  const db = getMockDb();
  const user = optionalMockUser();
  if (user) return db.userCarts[user.id] ?? null;
  const token = cartTokenStore.get();
  return token ? (db.guestCarts[token] ?? null) : null;
}

function buildCart(gameIds: number[]): Cart {
  const { games } = getMockDb();
  const items = gameIds
    .map((id) => games.find((game) => game.id === id))
    .filter((game) => game !== undefined)
    .map((game) => {
      const discount = activeDiscount(game.slug);
      return {
        gameId: game.id,
        title: game.title,
        slug: game.slug,
        basePrice: game.basePrice,
        finalPrice: effectivePrice(game.basePrice, discount),
        discountPercent: discount,
        hasActiveOffer: discount > 0,
      };
    });
  const subtotal = sumAmounts(items.map((item) => item.basePrice));
  const total = sumAmounts(items.map((item) => item.finalPrice));
  return { items, subtotal, discountTotal: subtractAmounts(subtotal, total), total };
}

const authenticated = () => ({ authenticated: tokenStore.get() !== null });

export const mockCartService: CartService = {
  async getCart() {
    await simulateRequest(authenticated());
    if (isEmptyScenario()) return buildCart([]);
    return buildCart(resolveReadonly() ?? []);
  },

  async addItem(gameId) {
    await simulateRequest(authenticated());
    const db = getMockDb();
    const game = db.games.find((candidate) => candidate.id === gameId);
    if (!game || !isForSale(game)) throw AppError.http(404, "Juego no encontrado.", { code: "not_found" });

    const user = optionalMockUser();
    let items: number[];
    if (user) {
      items = db.userCarts[user.id] ??= [];
    } else {
      let token = cartTokenStore.get();
      if (!token || !db.guestCarts[token]) {
        // Token ausente o desconocido: el servidor crea un carrito nuevo con otro token.
        token = randomToken();
        db.guestCarts[token] = [];
        cartTokenStore.set(token);
      }
      items = db.guestCarts[token];
    }
    if (!items.includes(gameId)) items.push(gameId);
    saveMockDb();
    return buildCart(items);
  },

  async removeItem(gameId) {
    await simulateRequest(authenticated());
    const items = resolveReadonly();
    if (!items) return buildCart([]);
    const index = items.indexOf(gameId);
    if (index >= 0) items.splice(index, 1);
    saveMockDb();
    return buildCart(items);
  },

  async clear() {
    await simulateRequest(authenticated());
    const items = resolveReadonly();
    if (items) {
      items.length = 0;
      saveMockDb();
    }
  },

  async merge() {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    const db = getMockDb();
    const target = (db.userCarts[user.id] ??= []);
    const token = cartTokenStore.get();
    const guest = token ? db.guestCarts[token] : undefined;
    if (token && guest) {
      for (const gameId of guest) if (!target.includes(gameId)) target.push(gameId);
      delete db.guestCarts[token];
    }
    cartTokenStore.clear();
    saveMockDb();
    return buildCart(target);
  },
};
