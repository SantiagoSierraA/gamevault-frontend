import type { MockGameRecord } from "@/mocks/data/catalog";
import type { GameImage } from "@/types/catalog";

function illustrations(game: MockGameRecord): GameImage[] {
  const cover: GameImage = { id: game.id * 100, url: `/mock/covers/${game.slug}.jpg`, isCover: true, sortOrder: 0 };
  const shots = Array.from({ length: game.screenshots }, (_, index) => ({
    id: game.id * 100 + index + 1,
    url: `/mock/shots/${game.slug}-${index + 1}.jpg`,
    isCover: false,
    sortOrder: index + 1,
  }));
  return [cover, ...shots];
}

/** La portada va primero, como en el backend. */
export function gameImages(game: MockGameRecord): GameImage[] {
  const images = game.images ?? illustrations(game);
  return [...images].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder);
}

/** Un juego eliminado no se vende aunque siga activo. */
export function isForSale(game: MockGameRecord): boolean {
  return game.isActive && !game.deletedAt;
}
