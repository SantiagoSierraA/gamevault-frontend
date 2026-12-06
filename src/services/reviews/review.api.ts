import { httpRequest } from "@/lib/http";
import type { ReviewService } from "@/services/reviews/review.service";
import type { Review } from "@/types/catalog";


interface ReviewDto {
  id: number;
  game_id: number;
  author_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export function mapReview(dto: ReviewDto): Review {
  return {
    id: dto.id,
    gameId: dto.game_id,
    authorName: dto.author_name,
    rating: dto.rating,
    comment: dto.comment,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const apiReviewService: ReviewService = {
  async createReview(gameId, input) {
    const { data } = await httpRequest<ReviewDto>(`/games/${gameId}/reviews`, {
      method: "POST",
      auth: "required",
      body: { rating: input.rating, comment: input.comment },
    });
    return mapReview(data);
  },
};
