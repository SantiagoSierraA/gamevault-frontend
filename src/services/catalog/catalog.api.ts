import { getConfig } from "@/lib/config";
import { httpRequest, type QueryParams } from "@/lib/http";
import type { CatalogService } from "@/services/catalog/catalog.service";
import type {
  CatalogFilters,
  Category,
  GameDetail,
  GameImage,
  GameSummary,
  Page,
  Review,
} from "@/types/catalog";

/** Adaptador api del catálogo: traduce snake_case del backend al modelo de la interfaz. */

interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

interface GameImageDto {
  id: number;
  url: string;
  is_cover: boolean;
  sort_order: number;
}

interface GameListItemDto {
  id: number;
  title: string;
  slug: string;
  platform: string;
  release_date: string | null;
  base_price: string | number;
  final_price: string | number;
  discount_percent: number;
  has_active_offer: boolean;
  cover_image_url: string | null;
}

interface GameDetailDto extends Omit<GameListItemDto, "cover_image_url"> {
  description: string | null;
  developer: string | null;
  publisher: string | null;
  images: GameImageDto[];
  categories: CategoryDto[];
  rating_average: number | null;
  rating_count: number;
}

interface ReviewDto {
  id: number;
  game_id: number;
  author_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

interface PageDto<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

/**
 * En modo desarrollo el backend guarda imágenes en ./media y devuelve rutas relativas
 * ("/media/x.png"); se resuelven contra la URL de la API. Las absolutas (Cloudinary) se respetan.
 */
export function resolveMediaUrl(url: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${getConfig().apiBaseUrl}${url}`;
  return null;
}

export const mapCategory = (dto: CategoryDto): Category => ({
  id: dto.id,
  name: dto.name,
  slug: dto.slug,
  description: dto.description,
});

export const mapImage = (dto: GameImageDto): GameImage => ({
  id: dto.id,
  url: resolveMediaUrl(dto.url) ?? "",
  isCover: dto.is_cover,
  sortOrder: dto.sort_order,
});

export function mapGameSummary(dto: GameListItemDto): GameSummary {
  return {
    id: dto.id,
    title: dto.title,
    slug: dto.slug,
    platform: dto.platform,
    releaseDate: dto.release_date,
    basePrice: String(dto.base_price),
    finalPrice: String(dto.final_price),
    discountPercent: dto.discount_percent,
    hasActiveOffer: dto.has_active_offer,
    coverImageUrl: resolveMediaUrl(dto.cover_image_url),
  };
}

function mapGameDetail(dto: GameDetailDto): GameDetail {
  return {
    id: dto.id,
    title: dto.title,
    slug: dto.slug,
    platform: dto.platform,
    releaseDate: dto.release_date,
    basePrice: String(dto.base_price),
    finalPrice: String(dto.final_price),
    discountPercent: dto.discount_percent,
    hasActiveOffer: dto.has_active_offer,
    description: dto.description,
    developer: dto.developer,
    publisher: dto.publisher,
    images: dto.images.map(mapImage).filter((image) => image.url !== ""),
    categories: dto.categories.map(mapCategory),
    ratingAverage: dto.rating_average,
    ratingCount: dto.rating_count,
  };
}

const mapReview = (dto: ReviewDto): Review => ({
  id: dto.id,
  gameId: dto.game_id,
  authorName: dto.author_name,
  rating: dto.rating,
  comment: dto.comment,
  createdAt: dto.created_at,
  updatedAt: dto.updated_at,
});

function mapPage<T, U>(dto: PageDto<T>, map: (item: T) => U): Page<U> {
  return { items: dto.items.map(map), page: dto.page, size: dto.size, total: dto.total, pages: dto.pages };
}

/** Traduce los filtros de la interfaz a los parámetros exactos de `GET /games`. */
export function toGamesQuery(filters: CatalogFilters): QueryParams {
  return {
    q: filters.q.trim() || undefined,
    categories: filters.categories,
    platform: filters.platform || undefined,
    price_min: filters.priceMin || undefined,
    price_max: filters.priceMax || undefined,
    on_offer: filters.onOffer ? true : undefined,
    min_rating: filters.minRating ?? undefined,
    sort: filters.sort,
    page: filters.page,
    size: filters.size,
  };
}

export const apiCatalogService: CatalogService = {
  async listGames(filters, signal) {
    const { data } = await httpRequest<PageDto<GameListItemDto>>("/games", {
      query: toGamesQuery(filters),
      signal,
    });
    return mapPage(data, mapGameSummary);
  },

  async getGame(slug, signal) {
    const { data } = await httpRequest<GameDetailDto>(`/games/${encodeURIComponent(slug)}`, { signal });
    return mapGameDetail(data);
  },

  async listReviews(slug, page, size, signal) {
    const { data } = await httpRequest<PageDto<ReviewDto>>(`/games/${encodeURIComponent(slug)}/reviews`, {
      query: { page, size },
      signal,
    });
    return mapPage(data, mapReview);
  },

  async listCategories(signal) {
    const { data } = await httpRequest<CategoryDto[]>("/categories", { signal });
    return data.map(mapCategory);
  },
};
