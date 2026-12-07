import { AppError } from "@/lib/errors";
import type { MockCategoryRecord, MockGameRecord } from "@/mocks/data/catalog";
import type { MockUserRecord } from "@/mocks/data/users";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { gameImages } from "@/mocks/games";
import { simulateRequest } from "@/mocks/runtime";
import { requireMockAdmin } from "@/mocks/session";
import type { AdminService } from "@/services/admin/admin.service";
import type {
  AdminCategory,
  AdminGameDetail,
  AdminGameListItem,
  AdminGameUpdate,
  AdminUser,
  CategoryInput,
  PopularityEntry,
} from "@/types/admin";
import type { Page } from "@/types/catalog";

/** Mismas reglas que los servicios admin_* del backend; lo eliminado se puede restaurar. */

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function now(): string {
  return new Date().toISOString().slice(0, 19);
}

async function asAdmin(): Promise<MockUserRecord> {
  await simulateRequest({ authenticated: true });
  return requireMockAdmin();
}

function invalid(message: string, field?: string): AppError {
  return AppError.http(422, message, {
    code: "validation_error",
    details: field ? [{ loc: ["body", field], msg: message }] : null,
  });
}

function notFound(message: string): AppError {
  return AppError.http(404, message, { code: "not_found" });
}

function paginate<T>(items: T[], page: number, size: number): Page<T> {
  if (page < 1 || size < 1 || size > 100) throw invalid("Datos de entrada invalidos.");
  return {
    items: items.slice((page - 1) * size, page * size),
    page,
    size,
    total: items.length,
    pages: Math.ceil(items.length / size),
  };
}

function findGame(id: number): MockGameRecord {
  const game = getMockDb().games.find((item) => item.id === id);
  if (!game) throw notFound("Juego no encontrado.");
  return game;
}

function toListItem(game: MockGameRecord): AdminGameListItem {
  return {
    id: game.id,
    title: game.title,
    slug: game.slug,
    platform: game.platform,
    basePrice: game.basePrice,
    isActive: game.isActive,
    deletedAt: game.deletedAt ?? null,
    createdAt: game.createdAt ?? `${game.releaseDate || "2026-08-01"}T12:00:00`,
  };
}

function toDetail(game: MockGameRecord): AdminGameDetail {
  const item = toListItem(game);
  return {
    ...item,
    description: game.description || null,
    developer: game.developer || null,
    publisher: game.publisher || null,
    releaseDate: game.releaseDate || null,
    updatedAt: game.updatedAt ?? item.createdAt,
    categories: getMockDb()
      .categories.filter((category) => game.categories.includes(category.slug))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ id, name, slug, description }) => ({ id, name, slug, description })),
    images: gameImages(game),
  };
}

function toAdminCategory(category: MockCategoryRecord): AdminCategory {
  return { ...category, deletedAt: category.deletedAt ?? null };
}

function toAdminUser(user: MockUserRecord): AdminUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isVerified: user.isVerified,
    isSuspended: user.isSuspended,
    suspendedAt: user.suspendedAt ?? null,
    suspensionReason: user.suspensionReason ?? null,
    createdAt: user.createdAt,
  };
}

// Largos de los esquemas de FastAPI: el mock rechaza lo mismo con 422.
function checkText(value: string | null | undefined, field: string, max: number, required = false): void {
  if (value === undefined || value === null) return;
  if (required && !value.trim()) throw invalid("Este campo es obligatorio.", field);
  if (value.length > max) throw invalid(`Debe tener como maximo ${max} caracteres.`, field);
}

function categorySlugs(ids: number[]): string[] {
  const categories = getMockDb().categories;
  const missing = ids.filter((id) => !categories.some((category) => category.id === id));
  if (missing.length) throw invalid(`Categorias invalidas: [${missing.join(", ")}]`, "category_ids");
  return categories.filter((category) => ids.includes(category.id)).map((category) => category.slug);
}

function applyGameChanges(game: MockGameRecord, changes: AdminGameUpdate): void {
  checkText(changes.title, "title", 255, true);
  checkText(changes.slug, "slug", 280, true);
  checkText(changes.platform, "platform", 100, true);
  checkText(changes.developer, "developer", 255);
  checkText(changes.publisher, "publisher", 255);
  checkText(changes.description, "description", 4000);
  if (changes.slug !== undefined) {
    if (!SLUG_PATTERN.test(changes.slug)) throw invalid("El slug no tiene un formato valido.", "slug");
    const taken = getMockDb().games.some((other) => other.slug === changes.slug && other.id !== game.id);
    if (taken) throw invalid("Ya existe un juego con ese slug.");
    game.slug = changes.slug;
  }
  if (changes.basePrice !== undefined) {
    if (!(Number(changes.basePrice) > 0)) throw invalid("El precio debe ser mayor que 0.", "base_price");
    game.basePrice = Number(changes.basePrice).toFixed(2);
  }
  if (changes.title !== undefined) game.title = changes.title;
  if (changes.platform !== undefined) game.platform = changes.platform;
  if (changes.description !== undefined) game.description = changes.description ?? "";
  if (changes.developer !== undefined) game.developer = changes.developer ?? "";
  if (changes.publisher !== undefined) game.publisher = changes.publisher ?? "";
  if (changes.releaseDate !== undefined) game.releaseDate = changes.releaseDate ?? "";
  if (changes.isActive !== undefined) game.isActive = changes.isActive;
  if (changes.categoryIds !== undefined) game.categories = categorySlugs(changes.categoryIds);
  game.updatedAt = now();
}

function findCategory(id: number): MockCategoryRecord {
  const category = getMockDb().categories.find((item) => item.id === id);
  if (!category) throw notFound("Categoria no encontrada.");
  return category;
}

function checkCategory(id: number | null, { name, slug, description }: Partial<CategoryInput>): void {
  checkText(name, "name", 100, true);
  checkText(slug, "slug", 120, true);
  checkText(description, "description", 500);
  const others = getMockDb().categories.filter((category) => category.id !== id);
  if (slug !== undefined) {
    if (!SLUG_PATTERN.test(slug)) throw invalid("El slug no tiene un formato valido.", "slug");
    if (others.some((category) => category.slug === slug)) throw invalid("Ya existe una categoria con ese slug.");
  }
  if (name !== undefined && others.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    throw invalid("Ya existe una categoria con ese nombre.");
  }
}

function findUser(id: number): MockUserRecord {
  const user = getMockDb().users.find((item) => item.id === id);
  if (!user) throw notFound("Usuario no encontrado.");
  return user;
}

function within(date: string, from: string | null, to: string | null): boolean {
  return (!from || date >= from) && (!to || date <= to);
}

function ranking(counts: Map<number, number>, limit: number): PopularityEntry[] {
  const games = getMockDb().games;
  return [...counts.entries()]
    .map(([gameId, count]) => ({ game: games.find((game) => game.id === gameId), count }))
    .filter((row): row is { game: MockGameRecord; count: number } => Boolean(row.game))
    .sort((a, b) => b.count - a.count || a.game.id - b.game.id)
    .slice(0, limit)
    .map(({ game, count }) => ({ gameId: game.id, title: game.title, slug: game.slug, count }));
}

function tally(counts: Map<number, number>, gameId: number | null): void {
  if (gameId !== null) counts.set(gameId, (counts.get(gameId) ?? 0) + 1);
}

export const mockAdminService: AdminService = {
  async listGames({ q, page, size }) {
    await asAdmin();
    const term = q.trim().toLowerCase();
    const games = getMockDb()
      .games.filter(
        (game) => !term || game.title.toLowerCase().includes(term) || game.description.toLowerCase().includes(term),
      )
      .map(toListItem)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
    return paginate(games, page, size);
  },

  async getGame(id) {
    await asAdmin();
    return toDetail(findGame(id));
  },

  async createGame(input) {
    await asAdmin();
    const db = getMockDb();
    const game: MockGameRecord = {
      id: Math.max(0, ...db.games.map((item) => item.id)) + 1,
      title: "",
      slug: "",
      description: "",
      developer: "",
      publisher: "",
      platform: "",
      releaseDate: "",
      basePrice: "0",
      categories: [],
      isActive: true,
      salesCount: 0,
      screenshots: 0,
      deletedAt: null,
      images: [],
      createdAt: now(),
    };
    applyGameChanges(game, input);
    db.games.push(game);
    saveMockDb();
    return toDetail(game);
  },

  async updateGame(id, changes) {
    await asAdmin();
    const game = findGame(id);
    applyGameChanges(game, changes);
    saveMockDb();
    return toDetail(game);
  },

  async deleteGame(id) {
    await asAdmin();
    const game = findGame(id);
    game.deletedAt ??= now();
    saveMockDb();
  },

  async restoreGame(id) {
    await asAdmin();
    const game = findGame(id);
    game.deletedAt = null;
    saveMockDb();
    return toDetail(game);
  },

  async uploadGameImage(gameId, file, isCover) {
    await asAdmin();
    const game = findGame(gameId);
    if (!file.type.startsWith("image/")) throw invalid("El archivo debe ser una imagen.", "file");
    const images = gameImages(game);
    if (isCover) images.forEach((image) => (image.isCover = false));
    const image = {
      id: Math.max(game.id * 100, ...images.map((item) => item.id)) + 1,
      // El mock no guarda archivos: la URL solo sirve en esta pestaña.
      url: typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : "",
      isCover,
      sortOrder: images.length,
    };
    game.images = [...images, image];
    game.updatedAt = now();
    saveMockDb();
    return image;
  },

  async deleteGameImage(gameId, imageId) {
    await asAdmin();
    const game = findGame(gameId);
    const images = gameImages(game);
    if (!images.some((image) => image.id === imageId)) throw notFound("Imagen no encontrada.");
    const removed = images.find((image) => image.id === imageId);
    if (removed?.url.startsWith("blob:")) URL.revokeObjectURL(removed.url);
    game.images = images.filter((image) => image.id !== imageId);
    saveMockDb();
  },

  async listCategories() {
    await asAdmin();
    return getMockDb()
      .categories.map(toAdminCategory)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async createCategory(input) {
    await asAdmin();
    checkCategory(null, input);
    const db = getMockDb();
    const category: MockCategoryRecord = {
      id: Math.max(0, ...db.categories.map((item) => item.id)) + 1,
      ...input,
      deletedAt: null,
    };
    db.categories.push(category);
    saveMockDb();
    return toAdminCategory(category);
  },

  async updateCategory(id, changes) {
    await asAdmin();
    const category = findCategory(id);
    checkCategory(id, changes);
    const previousSlug = category.slug;
    Object.assign(category, changes);
    // Los juegos guardan sus categorías por slug.
    if (changes.slug && changes.slug !== previousSlug) {
      for (const game of getMockDb().games) {
        game.categories = game.categories.map((slug) => (slug === previousSlug ? category.slug : slug));
      }
    }
    saveMockDb();
    return toAdminCategory(category);
  },

  async deleteCategory(id) {
    await asAdmin();
    const category = findCategory(id);
    category.deletedAt ??= now();
    saveMockDb();
  },

  async restoreCategory(id) {
    await asAdmin();
    const category = findCategory(id);
    category.deletedAt = null;
    saveMockDb();
    return toAdminCategory(category);
  },

  async listUsers({ page, size, role, isSuspended }) {
    await asAdmin();
    const users = getMockDb()
      .users.filter((user) => (role ? user.role === role : true))
      .filter((user) => (typeof isSuspended === "boolean" ? user.isSuspended === isSuspended : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toAdminUser);
    return paginate(users, page, size);
  },

  async suspendUser(id, reason) {
    const admin = await asAdmin();
    if (admin.id === id) {
      throw AppError.http(409, "No puedes suspender tu propia cuenta.", { code: "conflict" });
    }
    const user = findUser(id);
    checkText(reason, "reason", 500, true);
    user.isSuspended = true;
    user.suspendedAt = now();
    user.suspensionReason = reason;
    saveMockDb();
    return toAdminUser(user);
  },

  async reactivateUser(id) {
    await asAdmin();
    const user = findUser(id);
    user.isSuspended = false;
    user.suspendedAt = null;
    user.suspensionReason = null;
    saveMockDb();
    return toAdminUser(user);
  },

  async getPopularity({ from, to, limit }) {
    await asAdmin();
    if (limit < 1 || limit > 100) throw invalid("Datos de entrada invalidos.");
    const db = getMockDb();
    const wishlisted = new Map<number, number>();
    for (const entries of Object.values(db.wishlists)) {
      for (const entry of entries) if (within(entry.addedAt, from, to)) tally(wishlisted, entry.gameId);
    }
    const purchased = new Map<number, number>();
    for (const order of db.orders) {
      if (order.status !== "paid" || !within(order.paidAt, from, to)) continue;
      for (const item of order.items) tally(purchased, item.gameId);
    }
    return {
      dateFrom: from,
      dateTo: to,
      topWishlisted: ranking(wishlisted, limit),
      topPurchased: ranking(purchased, limit),
    };
  },
};
