import { describe, expect, it } from "vitest";
import {
  defaultFilters,
  describeFilters,
  hasActiveFilters,
  parseCatalogParams,
  resetFilters,
  toCatalogSearch,
  validatePriceRange,
} from "@/lib/catalog-filters";
import { toGamesQuery } from "@/services/catalog/catalog.api";
import type { Category } from "@/types/catalog";

/** Búsqueda y filtros combinables sincronizados con la URL. */

const categories: Category[] = [
  { id: 1, name: "Accion", slug: "accion", description: null },
  { id: 3, name: "RPG", slug: "rpg", description: null },
];

describe("Filtros del catálogo en la URL", () => {
  it("lee filtros combinados desde la URL y los vuelve a serializar igual", () => {
    const search =
      "?q=reino&categoria=accion&categoria=rpg&plataforma=PC&precio_min=10000&precio_max=30000&oferta=1&valoracion=4&orden=price_asc&pagina=2";
    const filters = parseCatalogParams(new URLSearchParams(search));

    expect(filters).toMatchObject({
      q: "reino",
      categories: ["accion", "rpg"],
      platform: "PC",
      priceMin: "10000",
      priceMax: "30000",
      onOffer: true,
      minRating: 4,
      sort: "price_asc",
      page: 2,
    });
    expect(toCatalogSearch(filters)).toBe(search);
  });

  it("descarta valores manipulados en lugar de fallar", () => {
    const filters = parseCatalogParams(
      new URLSearchParams("?categoria=<script>&plataforma=Atari&precio_min=-5&valoracion=9&orden=hack&pagina=0"),
    );
    expect(filters).toEqual(defaultFilters());
    expect(toCatalogSearch(filters)).toBe("");
  });

  it("traduce los filtros a los parámetros exactos de GET /games", () => {
    const query = toGamesQuery({
      ...defaultFilters(),
      q: "  glass ",
      categories: ["rpg", "aventura"],
      onOffer: true,
      minRating: 3,
    });
    expect(query).toEqual({
      q: "glass",
      categories: ["rpg", "aventura"],
      platform: undefined,
      price_min: undefined,
      price_max: undefined,
      on_offer: true,
      min_rating: 3,
      sort: "popularity_desc",
      page: 1,
      size: 12,
    });
  });

  it("muestra los criterios aplicados y permite quitarlos uno a uno o restablecerlos", () => {
    const filters = { ...defaultFilters(), q: "saga", categories: ["accion", "rpg"], onOffer: true, page: 3, sort: "title_asc" as const };
    const chips = describeFilters(filters, categories);

    expect(chips.map((chip) => chip.label)).toEqual([
      "Búsqueda: “saga”",
      "Categoría: Accion",
      "Categoría: RPG",
      "Solo ofertas",
    ]);
    const withoutAction = chips[1].remove();
    expect(withoutAction.categories).toEqual(["rpg"]);
    expect(withoutAction.page).toBe(1);

    const reset = resetFilters(filters);
    expect(hasActiveFilters(reset)).toBe(false);
    expect(reset.sort).toBe("title_asc");
  });

  it("valida el rango de precios antes de consultar", () => {
    expect(validatePriceRange("", "")).toBeNull();
    expect(validatePriceRange("5000", "20000")).toBeNull();
    expect(validatePriceRange("30000", "10000")).toMatch(/no puede ser mayor/);
    expect(validatePriceRange("-1", "")).toMatch(/mayores o iguales a 0/);
  });
});
