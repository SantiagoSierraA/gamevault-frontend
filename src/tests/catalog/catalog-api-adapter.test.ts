import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultFilters } from "@/lib/catalog-filters";
import { setFetchImplementation } from "@/lib/http";
import { apiCatalogService } from "@/services/catalog/catalog.api";

/** Contrato del adaptador api del catálogo frente al backend FastAPI. */

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("Adaptador api del catálogo", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
  });
  afterEach(() => setFetchImplementation(null));

  it("consulta GET /games con categorías repetidas y mapea montos y portadas", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        items: [
          {
            id: 1,
            title: "Crimson Vanguard",
            slug: "crimson-vanguard",
            platform: "PC",
            release_date: "2023-06-14",
            base_price: "29990.00",
            final_price: "23992.00",
            discount_percent: 20,
            has_active_offer: true,
            cover_image_url: "/media/1_cover.png",
          },
        ],
        page: 1,
        size: 12,
        total: 1,
        pages: 1,
      }),
    );

    const page = await apiCatalogService.listGames({
      ...defaultFilters(),
      categories: ["accion", "estrategia"],
      onOffer: true,
      priceMax: "30000",
    });

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe("/games");
    expect(url.searchParams.getAll("categories")).toEqual(["accion", "estrategia"]);
    expect(url.searchParams.get("on_offer")).toBe("true");
    expect(url.searchParams.get("price_max")).toBe("30000");
    expect(url.searchParams.has("q")).toBe(false);
    expect(fetchMock.mock.calls[0][1]?.headers).not.toHaveProperty("Authorization");

    expect(page.items[0]).toEqual({
      id: 1,
      title: "Crimson Vanguard",
      slug: "crimson-vanguard",
      platform: "PC",
      releaseDate: "2023-06-14",
      basePrice: "29990.00",
      finalPrice: "23992.00",
      discountPercent: 20,
      hasActiveOffer: true,
      coverImageUrl: "http://localhost:8000/media/1_cover.png",
    });
  });

  it("mapea el detalle por slug y propaga un 404 como AppError", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        id: 3,
        title: "Glass Kingdom",
        slug: "glass-kingdom",
        description: "RPG por turnos.",
        developer: "Prism Forge",
        publisher: "Prism Forge",
        platform: "Nintendo Switch",
        release_date: "2024-02-20",
        base_price: "34990.00",
        final_price: "34990.00",
        discount_percent: 0,
        has_active_offer: false,
        images: [{ id: 9, url: "https://placehold.co/600x800?text=Glass", is_cover: true, sort_order: 0 }],
        categories: [{ id: 3, name: "RPG", slug: "rpg", description: null }],
        rating_average: 4,
        rating_count: 1,
      }),
    );
    const detail = await apiCatalogService.getGame("glass-kingdom");
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/games/glass-kingdom");
    expect(detail).toMatchObject({
      ratingAverage: 4,
      ratingCount: 1,
      images: [{ id: 9, url: "https://placehold.co/600x800?text=Glass", isCover: true, sortOrder: 0 }],
    });

    fetchMock.mockResolvedValueOnce(
      jsonResponse(404, { error: { code: "not_found", message: "Juego no encontrado.", details: null }, request_id: "r9" }),
    );
    await expect(apiCatalogService.getGame("no-existe")).rejects.toMatchObject({ status: 404, requestId: "r9" });
  });

  it("pide las reseñas paginadas del juego", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        items: [
          {
            id: 1,
            game_id: 1,
            author_name: "Maria Torres",
            rating: 5,
            comment: "<b>Excelente</b>",
            created_at: "2026-10-02T14:20:00",
            updated_at: "2026-10-02T14:20:00",
          },
        ],
        page: 2,
        size: 5,
        total: 6,
        pages: 2,
      }),
    );
    const reviews = await apiCatalogService.listReviews("crimson-vanguard", 2, 5);
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe("/games/crimson-vanguard/reviews");
    expect(url.search).toBe("?page=2&size=5");
    expect(reviews.items[0]).toMatchObject({ authorName: "Maria Torres", comment: "<b>Excelente</b>" });
  });
});
