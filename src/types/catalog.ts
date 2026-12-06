/**
 * Tipos del catálogo público (Módulo 2), ya adaptados a la convención de la interfaz.
 * Los montos llegan del backend como string decimal (p. ej. "23992.00") y se mantienen así:
 * la interfaz solo los formatea para mostrarlos, nunca recalcula precios ni descuentos.
 */

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface GameImage {
  id: number;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

/** Fila del listado `GET /games`. */
export interface GameSummary {
  id: number;
  title: string;
  slug: string;
  platform: string;
  /** Fecha `YYYY-MM-DD` o null. */
  releaseDate: string | null;
  /** Precio de catálogo sin descuento (string decimal del servidor). */
  basePrice: string;
  /** Precio con la oferta vigente ya aplicada por el servidor. */
  finalPrice: string;
  discountPercent: number;
  hasActiveOffer: boolean;
  coverImageUrl: string | null;
}

/** Detalle `GET /games/{slug}`. */
export interface GameDetail extends Omit<GameSummary, "coverImageUrl"> {
  description: string | null;
  developer: string | null;
  publisher: string | null;
  images: GameImage[];
  categories: Category[];
  ratingAverage: number | null;
  ratingCount: number;
}

export interface Review {
  id: number;
  gameId: number;
  authorName: string;
  rating: number;
  comment: string | null;
  /** Fecha y hora UTC. */
  createdAt: string;
  updatedAt: string;
}

export interface ReviewInput {
  rating: number;
  /** null si no hay comentario. */
  comment: string | null;
}

/** Sobre de paginación común (`GamePage`, `ReviewPage`, ...). */
export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

export const GAME_SORTS = [
  "title_asc",
  "title_desc",
  "price_asc",
  "price_desc",
  "release_date_asc",
  "release_date_desc",
  "popularity_asc",
  "popularity_desc",
] as const;

export type GameSort = (typeof GAME_SORTS)[number];

/** Criterios combinables de búsqueda del catálogo. */
export interface CatalogFilters {
  q: string;
  categories: string[];
  platform: string;
  /** Precio final mínimo/máximo, como texto numérico ("" = sin límite). */
  priceMin: string;
  priceMax: string;
  onOffer: boolean;
  /** Promedio mínimo de reseñas (1 a 5) o null. */
  minRating: number | null;
  sort: GameSort;
  page: number;
  size: number;
}

/** Clasificación por edad: dato LOCAL de la interfaz (el backend no la modela). */
export interface Classification {
  code: string;
  label: string;
  description: string;
}
