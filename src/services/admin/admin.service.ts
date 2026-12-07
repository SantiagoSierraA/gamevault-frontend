import type {
  AdminCategory,
  AdminGameDetail,
  AdminGameInput,
  AdminGameListItem,
  AdminGameQuery,
  AdminGameUpdate,
  AdminUser,
  AdminUserQuery,
  CategoryInput,
  PopularityQuery,
  PopularityStats,
} from "@/types/admin";
import type { GameImage, Page } from "@/types/catalog";

/** Todo exige rol admin: 401 sin sesión y 403 con otro rol. Un slug repetido responde 422. */
export interface AdminService {
  listGames(query: AdminGameQuery, signal?: AbortSignal): Promise<Page<AdminGameListItem>>;
  getGame(id: number, signal?: AbortSignal): Promise<AdminGameDetail>;
  createGame(input: AdminGameInput): Promise<AdminGameDetail>;
  updateGame(id: number, changes: AdminGameUpdate): Promise<AdminGameDetail>;
  deleteGame(id: number): Promise<void>;
  restoreGame(id: number): Promise<AdminGameDetail>;
  /** 422 si el archivo no es una imagen. */
  uploadGameImage(gameId: number, file: File, isCover: boolean): Promise<GameImage>;
  deleteGameImage(gameId: number, imageId: number): Promise<void>;

  listCategories(signal?: AbortSignal): Promise<AdminCategory[]>;
  createCategory(input: CategoryInput): Promise<AdminCategory>;
  updateCategory(id: number, changes: Partial<CategoryInput>): Promise<AdminCategory>;
  deleteCategory(id: number): Promise<void>;
  restoreCategory(id: number): Promise<AdminCategory>;

  listUsers(query: AdminUserQuery, signal?: AbortSignal): Promise<Page<AdminUser>>;
  /** 409 si es la propia cuenta. */
  suspendUser(id: number, reason: string): Promise<AdminUser>;
  reactivateUser(id: number): Promise<AdminUser>;

  getPopularity(query: PopularityQuery, signal?: AbortSignal): Promise<PopularityStats>;
}
