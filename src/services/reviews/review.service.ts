import type { Review, ReviewInput } from "@/types/catalog";

/** Leer reseñas está en CatalogService. El servidor valida la compra (403) y que sea la primera (409). */
export interface ReviewService {
  createReview(gameId: number, input: ReviewInput): Promise<Review>;
}
