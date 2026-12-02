import { readJson, removeItem, STORAGE_KEYS, writeJson } from "@/lib/storage";
import {
  MOCK_CATEGORIES,
  MOCK_GAMES,
  MOCK_OFFERS,
  MOCK_REVIEWS,
  type MockGameRecord,
  type MockOfferRecord,
  type MockReviewRecord,
} from "@/mocks/data/catalog";
import { MOCK_ORDERS, type MockOrderRecord } from "@/mocks/data/orders";
import { MOCK_USERS, type MockUserRecord } from "@/mocks/data/users";
import { MOCK_WISHLISTS, type MockWishlistRecord } from "@/mocks/data/wishlist";
import type { Category } from "@/types/catalog";

/**
 * "Base de datos" del modo mock. Vive en memoria y se respalda en localStorage para que la
 * demostración sobreviva a una recarga. Puede restablecerse a los datos iniciales.
 * NO representa persistencia real: eso solo lo demuestra el backend FastAPI.
 */

export interface MockVerificationRecord {
  code: string;
  /** Epoch en ms. */
  expiresAt: number;
  failedAttempts: number;
  blockedUntil: number | null;
  lastSentAt: number;
}

export interface MockTokenRecord {
  userId: number;
  expiresAt: number;
}

export interface MockDatabase {
  users: MockUserRecord[];
  tokens: Record<string, MockTokenRecord>;
  revokedTokens: string[];
  verifications: Record<string, MockVerificationRecord>;
  categories: Category[];
  games: MockGameRecord[];
  offers: MockOfferRecord[];
  reviews: MockReviewRecord[];
  /** Carritos de invitado por token (ids de juego, en orden de agregado). */
  guestCarts: Record<string, number[]>;
  /** Carritos de cuentas por id de usuario. */
  userCarts: Record<number, number[]>;
  /** Órdenes pagadas; sus ítems definen la biblioteca de cada cuenta. */
  orders: MockOrderRecord[];
  wishlists: Record<number, MockWishlistRecord[]>;
  /** Epoch en ms en que se sembraron los datos: ancla las ventanas relativas de las ofertas. */
  seededAt: number;
}

function createSeed(): MockDatabase {
  return {
    users: MOCK_USERS.map((user) => ({ ...user })),
    tokens: {},
    revokedTokens: [],
    verifications: {},
    categories: MOCK_CATEGORIES.map((category) => ({ ...category })),
    games: MOCK_GAMES.map((game) => ({ ...game, categories: [...game.categories] })),
    offers: MOCK_OFFERS.map((offer) => ({ ...offer })),
    reviews: MOCK_REVIEWS.map((review) => ({ ...review })),
    guestCarts: {},
    // El modo mock pide 1 juego en el carrito inicial.
    userCarts: { 2: [6] },
    orders: MOCK_ORDERS.map((order) => ({ ...order, items: order.items.map((item) => ({ ...item })) })),
    wishlists: Object.fromEntries(
      Object.entries(MOCK_WISHLISTS).map(([userId, entries]) => [userId, entries.map((entry) => ({ ...entry }))]),
    ),
    seededAt: Date.now(),
  };
}

let memory: MockDatabase | null = null;

export function getMockDb(): MockDatabase {
  if (memory) return memory;
  const stored = readJson<MockDatabase>("local", STORAGE_KEYS.mockDatabase);
  memory = stored && Array.isArray(stored.users) ? { ...createSeed(), ...stored } : createSeed();
  return memory;
}

export function saveMockDb(): void {
  if (memory) writeJson("local", STORAGE_KEYS.mockDatabase, memory);
}

/** Restablece los datos de demostración iniciales. */
export function resetMockDb(): void {
  memory = createSeed();
  removeItem("local", STORAGE_KEYS.mockDatabase);
}
