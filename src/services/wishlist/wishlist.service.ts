import type { WishlistItem } from "@/types/wishlist";

export interface WishlistService {
  getWishlist(signal?: AbortSignal): Promise<WishlistItem[]>;
  /** 409 si ya estaba. */
  add(gameId: number): Promise<WishlistItem>;
  /** 404 si no estaba. */
  remove(gameId: number): Promise<void>;
}
