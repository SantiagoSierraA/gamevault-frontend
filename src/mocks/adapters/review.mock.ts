import { AppError } from "@/lib/errors";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { isForSale } from "@/mocks/games";
import { simulateRequest } from "@/mocks/runtime";
import { requireMockUser } from "@/mocks/session";
import type { ReviewService } from "@/services/reviews/review.service";

/** Mismas reglas que review_service: 404, 403 sin compra y 409 si ya la reseñó. */

function serverNow(): string {
  return new Date().toISOString().slice(0, 19);
}

function validationError(field: string, msg: string): AppError {
  return AppError.http(422, "Datos de entrada invalidos.", {
    code: "validation_error",
    details: [{ loc: ["body", field], msg }],
  });
}

export const mockReviewService: ReviewService = {
  async createReview(gameId, input) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
      throw validationError("rating", "Input should be between 1 and 5");
    }
    if (input.comment !== null && input.comment.length > 2000) {
      throw validationError("comment", "String should have at most 2000 characters");
    }

    const db = getMockDb();
    const game = db.games.find((candidate) => candidate.id === gameId);
    if (!game || !isForSale(game)) throw AppError.http(404, "Juego no encontrado.", { code: "not_found" });

    const owns = db.orders.some(
      (order) => order.userId === user.id && order.items.some((item) => item.gameId === gameId),
    );
    if (!owns) {
      throw AppError.http(403, "Solo puedes resenar juegos que posees en tu biblioteca.", { code: "forbidden" });
    }
    if (db.reviews.some((review) => review.gameSlug === game.slug && review.userId === user.id)) {
      throw AppError.http(409, "Ya resenaste este juego. Edita tu resena existente.", { code: "conflict" });
    }

    const now = serverNow();
    const record = {
      id: Math.max(0, ...db.reviews.map((review) => review.id)) + 1,
      gameSlug: game.slug,
      authorName: user.fullName,
      rating: input.rating,
      comment: input.comment,
      createdAt: now,
      userId: user.id,
    };
    db.reviews.push(record);
    saveMockDb();
    return {
      id: record.id,
      gameId: game.id,
      authorName: record.authorName,
      rating: record.rating,
      comment: record.comment,
      createdAt: now,
      updatedAt: now,
    };
  },
};
