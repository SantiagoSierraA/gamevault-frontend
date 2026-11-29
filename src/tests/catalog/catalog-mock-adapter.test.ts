import { beforeEach, describe, expect, it } from "vitest";
import { defaultFilters } from "@/lib/catalog-filters";
import { mockCatalogService } from "@/mocks/adapters/catalog.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import type { CatalogFilters } from "@/types/catalog";

/** Contrato CatalogService cumplido por el adaptador mock (mismas reglas que el backend). */

const filters = (patch: Partial<CatalogFilters> = {}): CatalogFilters => ({ ...defaultFilters(), ...patch });

describe("Adaptador mock del catálogo", () => {
  beforeEach(() => {
    resetMockDb();
    setMockScenario("normal");
  });

  it("pagina el catálogo con el sobre del backend", async () => {
    const first = await mockCatalogService.listGames(filters({ size: 5 }));
    expect(first).toMatchObject({ page: 1, size: 5, total: 12, pages: 3 });
    expect(first.items).toHaveLength(5);

    const last = await mockCatalogService.listGames(filters({ size: 5, page: 3 }));
    expect(last.items).toHaveLength(2);
  });

  it("solo las ofertas vigentes alteran el precio final (no las vencidas ni futuras)", async () => {
    const offers = await mockCatalogService.listGames(filters({ onOffer: true, sort: "title_asc" }));
    expect(offers.items.map((game) => game.slug)).toEqual(["crimson-vanguard", "iron-circuit", "nightfall-drift"]);
    expect(offers.items[0]).toMatchObject({ basePrice: "29990.00", finalPrice: "23992.00", discountPercent: 20 });

    const expired = await mockCatalogService.getGame("silver-horizon");
    const future = await mockCatalogService.getGame("glass-kingdom");
    expect(expired).toMatchObject({ hasActiveOffer: false, finalPrice: expired.basePrice });
    expect(future).toMatchObject({ hasActiveOffer: false, discountPercent: 0 });
  });

  it("combina búsqueda, categoría, plataforma y precio, y ordena por precio final", async () => {
    const rpgOnPc = await mockCatalogService.listGames(filters({ categories: ["rpg"], platform: "pc" }));
    expect(rpgOnPc.items.map((game) => game.slug)).toEqual(["frostwood-tales"]);

    const cheap = await mockCatalogService.listGames(filters({ priceMax: "20000", sort: "price_asc" }));
    expect(cheap.items.map((game) => [game.slug, game.finalPrice])).toEqual([
      ["nightfall-drift", "11994.00"],
      ["copper-skies", "17990.00"],
    ]);

    const search = await mockCatalogService.listGames(filters({ q: "CARRERAS" }));
    expect(search.items.map((game) => game.slug).sort()).toEqual(["iron-circuit", "velocity-nexus"]);
  });

  it("filtra por valoración mínima usando el promedio de reseñas", async () => {
    const page = await mockCatalogService.listGames(filters({ minRating: 4, sort: "title_asc" }));
    expect(page.items.map((game) => game.slug)).toEqual([
      "crimson-vanguard",
      "frostwood-tales",
      "glass-kingdom",
      "moonlit-harbor",
      "shattered-aegis",
    ]);
  });

  it("sin coincidencias responde una página vacía con pages = 0", async () => {
    const page = await mockCatalogService.listGames(filters({ q: "no-existe-ningun-juego" }));
    expect(page).toEqual({ items: [], page: 1, size: 12, total: 0, pages: 0 });
  });

  it("responde 404 para un juego inexistente y 422 para filtros inválidos", async () => {
    await expect(mockCatalogService.getGame("juego-fantasma")).rejects.toMatchObject({ status: 404 });
    await expect(mockCatalogService.listGames(filters({ priceMin: "-1" }))).rejects.toMatchObject({
      status: 422,
      code: "validation_error",
    });
  });

  it("entrega el detalle con imágenes, categorías y reseñas más nuevas primero", async () => {
    const game = await mockCatalogService.getGame("crimson-vanguard");
    expect(game.images[0]).toMatchObject({ isCover: true });
    expect(game.categories.map((category) => category.slug)).toEqual(["accion", "estrategia"]);
    expect(game).toMatchObject({ ratingAverage: 4, ratingCount: 3 });

    const reviews = await mockCatalogService.listReviews("crimson-vanguard", 1, 2);
    expect(reviews).toMatchObject({ total: 3, pages: 2 });
    expect(reviews.items.map((review) => review.authorName)).toEqual(["Camila Rojas", "Juan Perez"]);
  });

  it("aplica los escenarios de lista vacía y error 500", async () => {
    setMockScenario("empty");
    await expect(mockCatalogService.listGames(filters())).resolves.toMatchObject({ total: 0, items: [] });

    setMockScenario("server_error");
    await expect(mockCatalogService.listCategories()).rejects.toMatchObject({ status: 500 });
  });
});
