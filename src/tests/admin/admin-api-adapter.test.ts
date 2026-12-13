import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setFetchImplementation } from "@/lib/http";
import { tokenStore } from "@/lib/token-store";
import { apiAdminService } from "@/services/admin/admin.api";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("Adaptador api de administración", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
    tokenStore.clear();
    tokenStore.set("jwt-admin");
  });
  afterEach(() => setFetchImplementation(null));

  it("lista juegos con q, page y size y mapea a camelCase", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        items: [
          {
            id: 7,
            title: "Solar Reign",
            slug: "solar-reign",
            platform: "PC",
            base_price: "19990.00",
            is_active: false,
            deleted_at: "2026-12-01T10:00:00",
            created_at: "2026-09-01T10:00:00",
          },
        ],
        page: 2,
        size: 10,
        total: 11,
        pages: 2,
      }),
    );

    const page = await apiAdminService.listGames({ q: " solar ", page: 2, size: 10 });

    const [url, init] = fetchMock.mock.calls[0];
    const parsed = new URL(url);
    expect(parsed.pathname).toBe("/admin/games");
    expect(Object.fromEntries(parsed.searchParams)).toEqual({ q: "solar", page: "2", size: "10" });
    expect(init?.headers).toMatchObject({ Authorization: "Bearer jwt-admin" });
    expect(page.items[0]).toEqual({
      id: 7,
      title: "Solar Reign",
      slug: "solar-reign",
      platform: "PC",
      basePrice: "19990.00",
      isActive: false,
      deletedAt: "2026-12-01T10:00:00",
      createdAt: "2026-09-01T10:00:00",
    });
    expect(page.total).toBe(11);
  });

  it("edita con PATCH enviando solo los campos presentes en snake_case", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        id: 3,
        title: "RPG",
        slug: "rpg",
        platform: "PC",
        base_price: "100.00",
        is_active: false,
        deleted_at: null,
        created_at: "2026-09-01T10:00:00",
        description: null,
        developer: null,
        publisher: null,
        release_date: null,
        updated_at: "2026-12-07T10:00:00",
        categories: [],
        images: [],
      }),
    );

    await apiAdminService.updateGame(3, { basePrice: "100", isActive: false, categoryIds: [1, 2] });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/admin/games/3");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ base_price: "100", is_active: false, category_ids: [1, 2] });
  });

  it("sube imágenes como multipart sin fijar Content-Type", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(201, { id: 9, url: "https://cdn.test/a.png", is_cover: true, sort_order: 0 }),
    );
    const file = new File(["png"], "a.png", { type: "image/png" });

    const image = await apiAdminService.uploadGameImage(4, file, true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/admin/games/4/images");
    const body = init?.body as FormData;
    expect(body).toBeInstanceOf(FormData);
    expect(body.get("is_cover")).toBe("true");
    expect((body.get("file") as File).name).toBe("a.png");
    expect(init?.headers).not.toHaveProperty("Content-Type");
    expect(image).toEqual({ id: 9, url: "https://cdn.test/a.png", isCover: true, sortOrder: 0 });
  });

  it("suspende con PATCH y el motivo, y propaga el 409 de la propia cuenta", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(409, {
        error: { code: "conflict", message: "No puedes suspender tu propia cuenta.", details: null },
        request_id: "req-1",
      }),
    );

    await expect(apiAdminService.suspendUser(1, "prueba")).rejects.toMatchObject({
      status: 409,
      message: "No puedes suspender tu propia cuenta.",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/admin/users/1/suspend");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ reason: "prueba" });
  });

  it("pide popularidad con from, to y limit", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        date_from: "2026-12-01T00:00:00",
        date_to: null,
        top_wishlisted: [],
        top_purchased: [{ game_id: 1, title: "Crimson Vanguard", slug: "crimson-vanguard", count: 3 }],
      }),
    );

    const stats = await apiAdminService.getPopularity({ from: "2026-12-01T00:00:00", to: null, limit: 5 });

    const parsed = new URL(fetchMock.mock.calls[0][0]);
    expect(parsed.pathname).toBe("/admin/stats/popularity");
    expect(Object.fromEntries(parsed.searchParams)).toEqual({ from: "2026-12-01T00:00:00", limit: "5" });
    expect(stats.topPurchased).toEqual([{ gameId: 1, title: "Crimson Vanguard", slug: "crimson-vanguard", count: 3 }]);
    expect(stats.dateFrom).toBe("2026-12-01T00:00:00");
  });
});
