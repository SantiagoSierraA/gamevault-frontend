import { httpRequest } from "@/lib/http";
import type { LibraryService } from "@/services/library/library.service";
import type { LibraryItem } from "@/types/library";


interface LibraryItemDto {
  game_id: number;
  title: string;
  slug: string;
  platform: string;
  acquired_at: string;
  order_code: string;
}

export function mapLibraryItem(dto: LibraryItemDto): LibraryItem {
  return {
    gameId: dto.game_id,
    title: dto.title,
    slug: dto.slug,
    platform: dto.platform,
    acquiredAt: dto.acquired_at,
    orderCode: dto.order_code,
  };
}

export const apiLibraryService: LibraryService = {
  async getLibrary(signal) {
    const { data } = await httpRequest<LibraryItemDto[]>("/me/library", { auth: "required", signal });
    return data.map(mapLibraryItem);
  },
};
