/** Los precios ya traen la oferta vigente aplicada. */
export interface WishlistItem {
  gameId: number;
  title: string;
  slug: string;
  platform: string;
  basePrice: string;
  finalPrice: string;
  discountPercent: number;
  hasActiveOffer: boolean;
  /** En UTC. */
  addedAt: string;
}
