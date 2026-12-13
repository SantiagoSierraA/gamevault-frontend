import { beforeEach, describe, expect, it } from "vitest";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockLibraryService } from "@/mocks/adapters/library.mock";
import { mockReviewService } from "@/mocks/adapters/review.mock";
import { mockWishlistService } from "@/mocks/adapters/wishlist.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";

const CRIMSON = 1; // María lo compró y ya lo reseñó
const FROSTWOOD = 4; // María lo compró y no lo ha reseñado
const IRON = 5; // en los deseados de María
const COPPER = 12; // María no lo tiene

async function loginAsMaria() {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
}

describe("Adaptadores mock de biblioteca, deseados y reseñas", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
  });

  it("exigen sesión (401)", async () => {
    await expect(mockLibraryService.getLibrary()).rejects.toMatchObject({ status: 401 });
    await expect(mockWishlistService.getWishlist()).rejects.toMatchObject({ status: 401 });
    await expect(mockReviewService.createReview(FROSTWOOD, { rating: 5, comment: null })).rejects.toMatchObject({
      status: 401,
    });
  });

  it("la biblioteca son los juegos comprados, el más reciente primero", async () => {
    await loginAsMaria();
    const library = await mockLibraryService.getLibrary();
    expect(library.map((item) => item.title)).toEqual(["Frostwood Tales", "Crimson Vanguard", "Glass Kingdom"]);
    expect(library[0].orderCode).toBe("GV-20261021-5E6F7A8B");
  });

  it("deseados: agrega, rechaza repetidos (409) y quitar uno ausente responde 404", async () => {
    await loginAsMaria();
    expect((await mockWishlistService.getWishlist()).map((item) => item.gameId)).toEqual([IRON, 2]);

    await mockWishlistService.add(COPPER);
    await expect(mockWishlistService.add(COPPER)).rejects.toMatchObject({ status: 409 });
    expect((await mockWishlistService.getWishlist())[0].gameId).toBe(COPPER);

    await mockWishlistService.remove(COPPER);
    await expect(mockWishlistService.remove(COPPER)).rejects.toMatchObject({ status: 404 });
  });

  it("reseñas: 403 sin el juego, 409 si ya reseñó y 201 con evidencia de compra", async () => {
    await loginAsMaria();
    await expect(mockReviewService.createReview(COPPER, { rating: 4, comment: null })).rejects.toMatchObject({
      status: 403,
    });
    await expect(mockReviewService.createReview(CRIMSON, { rating: 4, comment: null })).rejects.toMatchObject({
      status: 409,
    });

    const review = await mockReviewService.createReview(FROSTWOOD, { rating: 5, comment: "Muy bonito." });
    expect(review).toMatchObject({ gameId: FROSTWOOD, authorName: "María Torres", rating: 5, comment: "Muy bonito." });
  });
});
