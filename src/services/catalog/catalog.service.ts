import type { CatalogFilters, Category, GameDetail, GameSummary, Page, Review } from "@/types/catalog";

/**
 * Contrato del catálogo público (sin autenticación). Lo implementan el adaptador api
 * (`GET /games`, `GET /games/{slug}`, `GET /games/{slug}/reviews`, `GET /categories`) y el mock.
 * Todos los errores se rechazan como `AppError` (404 juego inexistente, 422 filtros inválidos).
 */
export interface CatalogService {
  listGames(filters: CatalogFilters, signal?: AbortSignal): Promise<Page<GameSummary>>;
  getGame(slug: string, signal?: AbortSignal): Promise<GameDetail>;
  listReviews(slug: string, page: number, size: number, signal?: AbortSignal): Promise<Page<Review>>;
  listCategories(signal?: AbortSignal): Promise<Category[]>;
}
