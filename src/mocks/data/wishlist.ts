/** El modo mock pide 2 deseados para María (uno en oferta). */
export interface MockWishlistRecord {
  gameId: number;
  /** Fecha UTC sin zona, como la serializa el backend. */
  addedAt: string;
}

export const MOCK_WISHLISTS: Record<number, MockWishlistRecord[]> = {
  2: [
    { gameId: 5, addedAt: "2026-11-02T20:15:00" },
    { gameId: 2, addedAt: "2026-10-28T18:30:00" },
  ],
};
