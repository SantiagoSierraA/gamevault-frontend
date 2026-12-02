export interface LibraryItem {
  gameId: number;
  title: string;
  slug: string;
  platform: string;
  /** En UTC. */
  acquiredAt: string;
  orderCode: string;
}
