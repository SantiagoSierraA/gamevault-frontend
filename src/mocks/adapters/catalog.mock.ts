import { AppError } from "@/lib/errors";
import type { MockGameRecord } from "@/mocks/data/catalog";
import { getMockDb } from "@/mocks/db";
import { isEmptyScenario, simulateRequest } from "@/mocks/runtime";
import type { CatalogService } from "@/services/catalog/catalog.service";
import type { CatalogFilters, GameDetail, GameImage, GameSummary, Page } from "@/types/catalog";

/**
 * Adaptador mock del catálogo. Imita las reglas del backend (catalog_service / game_repository):
 * solo juegos activos, búsqueda en título y descripción, filtros combinables sobre el precio
 * final con la oferta vigente, desempate por id y `pages = 0` cuando no hay resultados.
 * Los precios que calcula aquí hacen el papel del SERVIDOR simulado: la interfaz solo los muestra.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function validationError(field: string, message: string): AppError {
  return AppError.http(422, "Datos de entrada invalidos.", {
    code: "validation_error",
    details: [{ loc: ["query", field], msg: message }],
  });
}

function notFound(): AppError {
  return AppError.http(404, "Juego no encontrado.", { code: "not_found" });
}

/** Descuento de la oferta vigente (ventanas relativas a la fecha de siembra, como el seed). */
function activeDiscount(slug: string, now = Date.now()): number {
  const { offers, seededAt } = getMockDb();
  const offer = offers.find((item) => {
    if (item.gameSlug !== slug) return false;
    const startsAt = seededAt + item.startsOffsetDays * DAY_MS;
    const endsAt = seededAt + item.endsOffsetDays * DAY_MS;
    return startsAt <= now && now < endsAt;
  });
  return offer?.discountPercent ?? 0;
}

/** Misma fórmula que compute_effective_price: base − base·pct/100, redondeado a 2 decimales. */
function effectivePrice(basePrice: string, discountPercent: number): string {
  const baseCents = Math.round(Number(basePrice) * 100);
  const finalCents = Math.round(baseCents - (baseCents * discountPercent) / 100);
  return (finalCents / 100).toFixed(2);
}

function ratingStats(slug: string): { average: number | null; count: number } {
  const ratings = getMockDb()
    .reviews.filter((review) => review.gameSlug === slug)
    .map((review) => review.rating);
  if (ratings.length === 0) return { average: null, count: 0 };
  return { average: ratings.reduce((sum, value) => sum + value, 0) / ratings.length, count: ratings.length };
}

function images(game: MockGameRecord): GameImage[] {
  const cover: GameImage = { id: game.id * 100, url: `/mock/covers/${game.slug}.svg`, isCover: true, sortOrder: 0 };
  const shots = Array.from({ length: game.screenshots }, (_, index) => ({
    id: game.id * 100 + index + 1,
    url: `/mock/shots/${game.slug}-${index + 1}.svg`,
    isCover: false,
    sortOrder: index + 1,
  }));
  return [cover, ...shots];
}

function toSummary(game: MockGameRecord): GameSummary {
  const discount = activeDiscount(game.slug);
  return {
    id: game.id,
    title: game.title,
    slug: game.slug,
    platform: game.platform,
    releaseDate: game.releaseDate,
    basePrice: game.basePrice,
    finalPrice: effectivePrice(game.basePrice, discount),
    discountPercent: discount,
    hasActiveOffer: discount > 0,
    coverImageUrl: images(game)[0].url,
  };
}

function paginate<T>(items: T[], page: number, size: number): Page<T> {
  const total = items.length;
  return {
    items: items.slice((page - 1) * size, page * size),
    page,
    size,
    total,
    pages: total ? Math.ceil(total / size) : 0,
  };
}

function parsePrice(raw: string, field: string): number | null {
  if (raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw validationError(field, "Input should be a valid decimal");
  if (value < 0) throw validationError(field, "Input should be greater than or equal to 0");
  return value;
}

function validatePaging(page: number, size: number): void {
  if (!Number.isInteger(page) || page < 1) throw validationError("page", "Input should be greater than or equal to 1");
  if (!Number.isInteger(size) || size < 1 || size > 100) {
    throw validationError("size", "Input should be less than or equal to 100");
  }
}

type Row = { game: MockGameRecord; summary: GameSummary; rating: number | null };

const COMPARATORS: Record<CatalogFilters["sort"], (a: Row, b: Row) => number> = {
  title_asc: (a, b) => a.game.title.localeCompare(b.game.title),
  title_desc: (a, b) => b.game.title.localeCompare(a.game.title),
  price_asc: (a, b) => Number(a.summary.finalPrice) - Number(b.summary.finalPrice),
  price_desc: (a, b) => Number(b.summary.finalPrice) - Number(a.summary.finalPrice),
  release_date_asc: (a, b) => a.game.releaseDate.localeCompare(b.game.releaseDate),
  release_date_desc: (a, b) => b.game.releaseDate.localeCompare(a.game.releaseDate),
  popularity_asc: (a, b) => a.game.salesCount - b.game.salesCount,
  popularity_desc: (a, b) => b.game.salesCount - a.game.salesCount,
};

function findActiveGame(slug: string): MockGameRecord {
  const game = getMockDb().games.find((item) => item.slug === slug && item.isActive);
  if (!game) throw notFound();
  return game;
}

export const mockCatalogService: CatalogService = {
  async listGames(filters) {
    await simulateRequest();
    validatePaging(filters.page, filters.size);
    const priceMin = parsePrice(filters.priceMin, "price_min");
    const priceMax = parsePrice(filters.priceMax, "price_max");
    if (filters.minRating !== null && (filters.minRating < 1 || filters.minRating > 5)) {
      throw validationError("min_rating", "Input should be between 1 and 5");
    }
    if (isEmptyScenario()) return paginate<GameSummary>([], filters.page, filters.size);

    const q = filters.q.trim().toLowerCase();
    const platform = filters.platform.trim().toLowerCase();
    const rows: Row[] = getMockDb()
      .games.filter((game) => game.isActive)
      .map((game) => ({ game, summary: toSummary(game), rating: ratingStats(game.slug).average }))
      .filter(({ game, summary, rating }) => {
        if (q && !game.title.toLowerCase().includes(q) && !game.description.toLowerCase().includes(q)) return false;
        if (filters.categories.length && !game.categories.some((slug) => filters.categories.includes(slug))) {
          return false;
        }
        if (platform && game.platform.toLowerCase() !== platform) return false;
        const price = Number(summary.finalPrice);
        if (priceMin !== null && price < priceMin) return false;
        if (priceMax !== null && price > priceMax) return false;
        if (filters.onOffer && !summary.hasActiveOffer) return false;
        if (filters.minRating !== null && (rating === null || rating < filters.minRating)) return false;
        return true;
      });

    rows.sort((a, b) => COMPARATORS[filters.sort](a, b) || a.game.id - b.game.id);
    return paginate(
      rows.map((row) => row.summary),
      filters.page,
      filters.size,
    );
  },

  async getGame(slug) {
    await simulateRequest();
    const game = findActiveGame(slug);
    const db = getMockDb();
    const stats = ratingStats(slug);
    const { coverImageUrl: _cover, ...summary } = toSummary(game);
    void _cover;
    const detail: GameDetail = {
      ...summary,
      description: game.description,
      developer: game.developer,
      publisher: game.publisher,
      images: images(game),
      categories: db.categories.filter((category) => game.categories.includes(category.slug)),
      ratingAverage: stats.average,
      ratingCount: stats.count,
    };
    return detail;
  },

  async listReviews(slug, page, size) {
    await simulateRequest();
    validatePaging(page, size);
    const game = findActiveGame(slug);
    if (isEmptyScenario()) return paginate([], page, size);
    const reviews = getMockDb()
      .reviews.filter((review) => review.gameSlug === game.slug)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
      .map((review) => ({
        id: review.id,
        gameId: game.id,
        authorName: review.authorName,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        updatedAt: review.createdAt,
      }));
    return paginate(reviews, page, size);
  },

  async listCategories() {
    await simulateRequest();
    return getMockDb().categories.map((category) => ({ ...category }));
  },
};
