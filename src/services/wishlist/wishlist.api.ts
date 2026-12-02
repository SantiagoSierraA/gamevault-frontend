import { httpRequest } from "@/lib/http";
import type { WishlistService } from "@/services/wishlist/wishlist.service";
import type { WishlistItem } from "@/types/wishlist";


interface WishlistItemDto {
  game_id: number;
  title: string;
  slug: string;
  platform: string;
  base_price: string | number;
  final_price: string | number;
  discount_percent: number;
  has_active_offer: boolean;
  added_at: string;
}

export function mapWishlistItem(dto: WishlistItemDto): WishlistItem {
  return {
    gameId: dto.game_id,
    title: dto.title,
    slug: dto.slug,
    platform: dto.platform,
    basePrice: String(dto.base_price),
    finalPrice: String(dto.final_price),
    discountPercent: dto.discount_percent,
    hasActiveOffer: dto.has_active_offer,
    addedAt: dto.added_at,
  };
}

export const apiWishlistService: WishlistService = {
  async getWishlist(signal) {
    const { data } = await httpRequest<WishlistItemDto[]>("/me/wishlist", { auth: "required", signal });
    return data.map(mapWishlistItem);
  },

  async add(gameId) {
    const { data } = await httpRequest<WishlistItemDto>(`/me/wishlist/${gameId}`, {
      method: "POST",
      auth: "required",
    });
    return mapWishlistItem(data);
  },

  async remove(gameId) {
    await httpRequest<void>(`/me/wishlist/${gameId}`, { method: "DELETE", auth: "required" });
  },
};
