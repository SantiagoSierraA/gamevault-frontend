import { getConfig, type DataSource } from "@/lib/config";
import { mockAdminService } from "@/mocks/adapters/admin.mock";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { mockCatalogService } from "@/mocks/adapters/catalog.mock";
import { mockLibraryService } from "@/mocks/adapters/library.mock";
import { mockOrderService } from "@/mocks/adapters/order.mock";
import { mockReviewService } from "@/mocks/adapters/review.mock";
import { mockWishlistService } from "@/mocks/adapters/wishlist.mock";
import { apiAdminService } from "@/services/admin/admin.api";
import type { AdminService } from "@/services/admin/admin.service";
import { apiAuthService } from "@/services/auth/auth.api";
import type { AuthService } from "@/services/auth/auth.service";
import { apiCartService } from "@/services/cart/cart.api";
import type { CartService } from "@/services/cart/cart.service";
import { apiCatalogService } from "@/services/catalog/catalog.api";
import type { CatalogService } from "@/services/catalog/catalog.service";
import { apiLibraryService } from "@/services/library/library.api";
import type { LibraryService } from "@/services/library/library.service";
import { apiOrderService } from "@/services/orders/order.api";
import type { OrderService } from "@/services/orders/order.service";
import { apiReviewService } from "@/services/reviews/review.api";
import type { ReviewService } from "@/services/reviews/review.service";
import { apiWishlistService } from "@/services/wishlist/wishlist.api";
import type { WishlistService } from "@/services/wishlist/wishlist.service";

/**
 * Fábrica de servicios: el ÚNICO lugar que decide qué adaptador responde cada contrato.
 * Cambiar NEXT_PUBLIC_DATA_SOURCE basta para alternar entre mock y api; páginas, hooks y
 * componentes consumen siempre las mismas interfaces.
 */
export interface Services {
  dataSource: DataSource;
  auth: AuthService;
  catalog: CatalogService;
  cart: CartService;
  orders: OrderService;
  library: LibraryService;
  wishlist: WishlistService;
  reviews: ReviewService;
  admin: AdminService;
}

const ADAPTERS: Record<DataSource, Omit<Services, "dataSource">> = {
  mock: {
    auth: mockAuthService,
    catalog: mockCatalogService,
    cart: mockCartService,
    orders: mockOrderService,
    library: mockLibraryService,
    wishlist: mockWishlistService,
    reviews: mockReviewService,
    admin: mockAdminService,
  },
  api: {
    auth: apiAuthService,
    catalog: apiCatalogService,
    cart: apiCartService,
    orders: apiOrderService,
    library: apiLibraryService,
    wishlist: apiWishlistService,
    reviews: apiReviewService,
    admin: apiAdminService,
  },
};

let cached: Services | null = null;

export function getServices(): Services {
  if (cached) return cached;
  const { dataSource } = getConfig();
  cached = { dataSource, ...ADAPTERS[dataSource] };
  return cached;
}

/** Solo para pruebas: fuerza un conjunto de servicios (los no indicados usan el mock). */
export function setServicesForTesting(services: (Partial<Services> & Pick<Services, "dataSource">) | null): void {
  cached = services ? { ...ADAPTERS.mock, ...services } : null;
}

export type {
  AdminService,
  AuthService,
  CartService,
  CatalogService,
  LibraryService,
  OrderService,
  ReviewService,
  WishlistService,
};
