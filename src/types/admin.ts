import type { UserRole } from "@/types/auth";
import type { Category, GameImage } from "@/types/catalog";

/** Incluye juegos inactivos y eliminados: se distinguen por `isActive` y `deletedAt`. */
export interface AdminGameListItem {
  id: number;
  title: string;
  slug: string;
  platform: string;
  basePrice: string;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
}

export interface AdminGameDetail extends AdminGameListItem {
  description: string | null;
  developer: string | null;
  publisher: string | null;
  /** `YYYY-MM-DD`. */
  releaseDate: string | null;
  updatedAt: string;
  categories: Category[];
  images: GameImage[];
}

export interface AdminGameInput {
  title: string;
  slug: string;
  description: string | null;
  developer: string | null;
  publisher: string | null;
  platform: string;
  releaseDate: string | null;
  basePrice: string;
  categoryIds: number[];
}

/** Solo se envían los campos presentes; los omitidos no cambian. */
export type AdminGameUpdate = Partial<AdminGameInput & { isActive: boolean }>;

export interface AdminGameQuery {
  q: string;
  page: number;
  size: number;
}

export interface AdminCategory extends Category {
  deletedAt: string | null;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string | null;
}

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  isVerified: boolean;
  isSuspended: boolean;
  suspendedAt: string | null;
  suspensionReason: string | null;
  createdAt: string;
}

export interface AdminUserQuery {
  page: number;
  size: number;
  role?: UserRole | null;
  isSuspended?: boolean | null;
}

export interface PopularityEntry {
  gameId: number;
  title: string;
  slug: string;
  count: number;
}

export interface PopularityStats {
  dateFrom: string | null;
  dateTo: string | null;
  topWishlisted: PopularityEntry[];
  topPurchased: PopularityEntry[];
}

export interface PopularityQuery {
  /** Fecha y hora UTC sin zona; null deja el período abierto. */
  from: string | null;
  to: string | null;
  limit: number;
}
