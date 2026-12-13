import { AppError } from "@/lib/errors";
import type { MockGameRecord } from "@/mocks/data/catalog";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { isForSale } from "@/mocks/games";
import { activeDiscount, effectivePrice } from "@/mocks/pricing";
import { isEmptyScenario, simulateRequest } from "@/mocks/runtime";
import { requireMockUser } from "@/mocks/session";
import type { WishlistService } from "@/services/wishlist/wishlist.service";
import type { WishlistItem } from "@/types/wishlist";

/** Mismas reglas que wishlist_service: 404 fuera de venta, 409 repetido, 404 al quitar. */

function serverNow(): string {
  return new Date().toISOString().slice(0, 19);
}

function toItem(game: MockGameRecord, addedAt: string): WishlistItem {
  const discount = activeDiscount(game.slug);
  return {
    gameId: game.id,
    title: game.title,
    slug: game.slug,
    platform: game.platform,
    basePrice: game.basePrice,
    finalPrice: effectivePrice(game.basePrice, discount),
    discountPercent: discount,
    hasActiveOffer: discount > 0,
    addedAt,
  };
}

export const mockWishlistService: WishlistService = {
  async getWishlist() {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    if (isEmptyScenario()) return [];
    const db = getMockDb();
    return (db.wishlists[user.id] ?? [])
      .map((entry) => ({ entry, game: db.games.find((game) => game.id === entry.gameId) }))
      .filter((row): row is { entry: typeof row.entry; game: MockGameRecord } => Boolean(row.game && isForSale(row.game)))
      .sort((a, b) => b.entry.addedAt.localeCompare(a.entry.addedAt))
      .map(({ entry, game }) => toItem(game, entry.addedAt));
  },

  async add(gameId) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    const db = getMockDb();
    const game = db.games.find((candidate) => candidate.id === gameId);
    if (!game || !isForSale(game)) throw AppError.http(404, "Juego no encontrado.", { code: "not_found" });
    const list = db.wishlists[user.id] ?? [];
    if (list.some((entry) => entry.gameId === gameId)) {
      throw AppError.http(409, "Este juego ya esta en tu wishlist.", { code: "conflict" });
    }
    const addedAt = serverNow();
    db.wishlists[user.id] = [...list, { gameId, addedAt }];
    saveMockDb();
    return toItem(game, addedAt);
  },

  async remove(gameId) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    const db = getMockDb();
    const list = db.wishlists[user.id] ?? [];
    if (!list.some((entry) => entry.gameId === gameId)) {
      throw AppError.http(404, "Ese juego no esta en tu wishlist.", { code: "not_found" });
    }
    db.wishlists[user.id] = list.filter((entry) => entry.gameId !== gameId);
    saveMockDb();
  },
};
