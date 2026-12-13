import { httpRequest } from "@/lib/http";
import type { AdminService } from "@/services/admin/admin.service";
import { mapCategory, mapImage } from "@/services/catalog/catalog.api";
import type {
  AdminCategory,
  AdminGameDetail,
  AdminGameInput,
  AdminGameListItem,
  AdminGameUpdate,
  AdminUser,
  CategoryInput,
  PopularityEntry,
  PopularityStats,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import type { GameImage, Page } from "@/types/catalog";

interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

interface AdminCategoryDto extends CategoryDto {
  deleted_at: string | null;
}

interface GameImageDto {
  id: number;
  url: string;
  is_cover: boolean;
  sort_order: number;
}

interface AdminGameListItemDto {
  id: number;
  title: string;
  slug: string;
  platform: string;
  base_price: string | number;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
}

interface AdminGameDetailDto extends AdminGameListItemDto {
  description: string | null;
  developer: string | null;
  publisher: string | null;
  release_date: string | null;
  updated_at: string;
  categories: CategoryDto[];
  images: GameImageDto[];
}

interface AdminUserDto {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
  is_suspended: boolean;
  suspended_at: string | null;
  suspension_reason: string | null;
  created_at: string;
}

interface PopularityEntryDto {
  game_id: number;
  title: string;
  slug: string;
  count: number;
}

interface PopularityStatsDto {
  date_from: string | null;
  date_to: string | null;
  top_wishlisted: PopularityEntryDto[];
  top_purchased: PopularityEntryDto[];
}

interface PageDto<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

function mapGameListItem(dto: AdminGameListItemDto): AdminGameListItem {
  return {
    id: dto.id,
    title: dto.title,
    slug: dto.slug,
    platform: dto.platform,
    basePrice: String(dto.base_price),
    isActive: dto.is_active,
    deletedAt: dto.deleted_at,
    createdAt: dto.created_at,
  };
}

function mapGameDetail(dto: AdminGameDetailDto): AdminGameDetail {
  return {
    ...mapGameListItem(dto),
    description: dto.description,
    developer: dto.developer,
    publisher: dto.publisher,
    releaseDate: dto.release_date,
    updatedAt: dto.updated_at,
    categories: dto.categories.map(mapCategory),
    images: dto.images.map(mapImage),
  };
}

const mapAdminCategory = (dto: AdminCategoryDto): AdminCategory => ({
  ...mapCategory(dto),
  deletedAt: dto.deleted_at,
});

const mapUser = (dto: AdminUserDto): AdminUser => ({
  id: dto.id,
  email: dto.email,
  fullName: dto.full_name,
  role: dto.role,
  isVerified: dto.is_verified,
  isSuspended: dto.is_suspended,
  suspendedAt: dto.suspended_at,
  suspensionReason: dto.suspension_reason,
  createdAt: dto.created_at,
});

const mapEntry = (dto: PopularityEntryDto): PopularityEntry => ({
  gameId: dto.game_id,
  title: dto.title,
  slug: dto.slug,
  count: dto.count,
});

function mapPage<T, U>(dto: PageDto<T>, map: (item: T) => U): Page<U> {
  return { items: dto.items.map(map), page: dto.page, size: dto.size, total: dto.total, pages: dto.pages };
}

/** Pasa a snake_case solo los campos presentes: en un PATCH lo omitido no se toca. */
function toGameBody(input: AdminGameUpdate): Record<string, unknown> {
  const fields: Record<string, unknown> = {
    title: input.title,
    slug: input.slug,
    description: input.description,
    developer: input.developer,
    publisher: input.publisher,
    platform: input.platform,
    release_date: input.releaseDate,
    base_price: input.basePrice,
    is_active: input.isActive,
    category_ids: input.categoryIds,
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

export const apiAdminService: AdminService = {
  async listGames({ q, page, size }, signal) {
    const { data } = await httpRequest<PageDto<AdminGameListItemDto>>("/admin/games", {
      query: { q: q.trim(), page, size },
      auth: "required",
      signal,
    });
    return mapPage(data, mapGameListItem);
  },

  async getGame(id, signal) {
    const { data } = await httpRequest<AdminGameDetailDto>(`/admin/games/${id}`, { auth: "required", signal });
    return mapGameDetail(data);
  },

  async createGame(input: AdminGameInput) {
    const { data } = await httpRequest<AdminGameDetailDto>("/admin/games", {
      method: "POST",
      body: toGameBody(input),
      auth: "required",
    });
    return mapGameDetail(data);
  },

  async updateGame(id, changes) {
    const { data } = await httpRequest<AdminGameDetailDto>(`/admin/games/${id}`, {
      method: "PATCH",
      body: toGameBody(changes),
      auth: "required",
    });
    return mapGameDetail(data);
  },

  async deleteGame(id) {
    await httpRequest<void>(`/admin/games/${id}`, { method: "DELETE", auth: "required" });
  },

  async restoreGame(id) {
    const { data } = await httpRequest<AdminGameDetailDto>(`/admin/games/${id}/restore`, {
      method: "POST",
      auth: "required",
    });
    return mapGameDetail(data);
  },

  async uploadGameImage(gameId, file, isCover): Promise<GameImage> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("is_cover", String(isCover));
    const { data } = await httpRequest<GameImageDto>(`/admin/games/${gameId}/images`, {
      method: "POST",
      formData,
      auth: "required",
      // Subir una imagen tarda más que una petición JSON.
      timeoutMs: 60_000,
    });
    return mapImage(data);
  },

  async deleteGameImage(gameId, imageId) {
    await httpRequest<void>(`/admin/games/${gameId}/images/${imageId}`, { method: "DELETE", auth: "required" });
  },

  async listCategories(signal) {
    const { data } = await httpRequest<AdminCategoryDto[]>("/admin/categories", { auth: "required", signal });
    return data.map(mapAdminCategory);
  },

  async createCategory(input: CategoryInput) {
    const { data } = await httpRequest<AdminCategoryDto>("/admin/categories", {
      method: "POST",
      body: input,
      auth: "required",
    });
    return mapAdminCategory(data);
  },

  async updateCategory(id, changes) {
    const { data } = await httpRequest<AdminCategoryDto>(`/admin/categories/${id}`, {
      method: "PATCH",
      body: changes,
      auth: "required",
    });
    return mapAdminCategory(data);
  },

  async deleteCategory(id) {
    await httpRequest<void>(`/admin/categories/${id}`, { method: "DELETE", auth: "required" });
  },

  async restoreCategory(id) {
    const { data } = await httpRequest<AdminCategoryDto>(`/admin/categories/${id}/restore`, {
      method: "POST",
      auth: "required",
    });
    return mapAdminCategory(data);
  },

  async listUsers({ page, size, role, isSuspended }, signal) {
    const { data } = await httpRequest<PageDto<AdminUserDto>>("/admin/users", {
      query: { page, size, role, is_suspended: isSuspended },
      auth: "required",
      signal,
    });
    return mapPage(data, mapUser);
  },

  async suspendUser(id, reason) {
    const { data } = await httpRequest<AdminUserDto>(`/admin/users/${id}/suspend`, {
      method: "PATCH",
      body: { reason },
      auth: "required",
    });
    return mapUser(data);
  },

  async reactivateUser(id) {
    const { data } = await httpRequest<AdminUserDto>(`/admin/users/${id}/reactivate`, {
      method: "PATCH",
      auth: "required",
    });
    return mapUser(data);
  },

  async getPopularity({ from, to, limit }, signal): Promise<PopularityStats> {
    const { data } = await httpRequest<PopularityStatsDto>("/admin/stats/popularity", {
      query: { from, to, limit },
      auth: "required",
      signal,
    });
    return {
      dateFrom: data.date_from,
      dateTo: data.date_to,
      topWishlisted: data.top_wishlisted.map(mapEntry),
      topPurchased: data.top_purchased.map(mapEntry),
    };
  },
};
