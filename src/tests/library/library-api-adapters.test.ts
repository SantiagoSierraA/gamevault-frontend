import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setFetchImplementation } from "@/lib/http";
import { tokenStore } from "@/lib/token-store";
import { apiLibraryService } from "@/services/library/library.api";
import { apiReviewService } from "@/services/reviews/review.api";
import { apiWishlistService } from "@/services/wishlist/wishlist.api";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Adaptadores api de biblioteca, deseados y reseñas", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
    tokenStore.clear();
    tokenStore.set("jwt-1");
  });
  afterEach(() => setFetchImplementation(null));

  it("lee la biblioteca con GET /me/library y Bearer", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, [
        {
          game_id: 4,
          title: "Frostwood Tales",
          slug: "frostwood-tales",
          platform: "PC",
          acquired_at: "2026-10-21T22:40:00",
          order_code: "GV-20261021-5E6F7A8B",
        },
      ]),
    );

    const library = await apiLibraryService.getLibrary();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/me/library");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer jwt-1" });
    expect(library).toEqual([
      {
        gameId: 4,
        title: "Frostwood Tales",
        slug: "frostwood-tales",
        platform: "PC",
        acquiredAt: "2026-10-21T22:40:00",
        orderCode: "GV-20261021-5E6F7A8B",
      },
    ]);
  });

  it("agrega con POST y quita con DELETE /me/wishlist/{game_id}", async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse(201, {
          game_id: 5,
          title: "Iron Circuit",
          slug: "iron-circuit",
          platform: "Xbox Series X",
          base_price: "27990.00",
          final_price: "20992.50",
          discount_percent: 25,
          has_active_offer: true,
          added_at: "2026-12-02T15:00:00",
        }),
      )
      .mockResolvedValueOnce(jsonResponse(204, null));

    const added = await apiWishlistService.add(5);
    await apiWishlistService.remove(5);

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/me/wishlist/5");
    expect(fetchMock.mock.calls[0][1]?.method).toBe("POST");
    expect(fetchMock.mock.calls[1][1]?.method).toBe("DELETE");
    expect(added).toMatchObject({ gameId: 5, finalPrice: "20992.50", hasActiveOffer: true, addedAt: "2026-12-02T15:00:00" });
  });

  it("publica la reseña con POST /games/{game_id}/reviews y entrega el 403 del servidor", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(403, {
        error: { code: "forbidden", message: "Solo puedes resenar juegos que posees en tu biblioteca.", details: null },
        request_id: "req-1",
      }),
    );

    await expect(apiReviewService.createReview(7, { rating: 4, comment: "Bueno" })).rejects.toMatchObject({
      status: 403,
      code: "forbidden",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/games/7/reviews");
    expect(JSON.parse(String(init?.body))).toEqual({ rating: 4, comment: "Bueno" });
  });
});
