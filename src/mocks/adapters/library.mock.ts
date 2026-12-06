import { getMockDb } from "@/mocks/db";
import { isEmptyScenario, simulateRequest } from "@/mocks/runtime";
import { requireMockUser } from "@/mocks/session";
import type { LibraryService } from "@/services/library/library.service";
import type { LibraryItem } from "@/types/library";

/** Como en el backend: los juegos de las órdenes pagadas, la más reciente primero. */
export const mockLibraryService: LibraryService = {
  async getLibrary() {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    if (isEmptyScenario()) return [];

    const db = getMockDb();
    const items: LibraryItem[] = [];
    for (const order of db.orders.filter((candidate) => candidate.userId === user.id)) {
      for (const orderItem of order.items) {
        const game = db.games.find((candidate) => candidate.id === orderItem.gameId);
        if (!game) continue;
        items.push({
          gameId: game.id,
          title: game.title,
          slug: game.slug,
          platform: game.platform,
          acquiredAt: order.paidAt,
          orderCode: order.orderCode,
        });
      }
    }
    return items.sort((a, b) => b.acquiredAt.localeCompare(a.acquiredAt));
  },
};
