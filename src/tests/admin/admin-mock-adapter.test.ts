import { beforeEach, describe, expect, it } from "vitest";
import { tokenStore } from "@/lib/token-store";
import { mockAdminService } from "@/mocks/adapters/admin.mock";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCatalogService } from "@/mocks/adapters/catalog.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import type { AdminGameInput } from "@/types/admin";

const NEW_GAME: AdminGameInput = {
  title: "Aurora Drift",
  slug: "aurora-drift",
  description: null,
  developer: null,
  publisher: null,
  platform: "PC",
  releaseDate: "2026-12-01",
  basePrice: "12990",
  categoryIds: [3],
};

async function loginAs(email: string, password: string) {
  const session = await mockAuthService.login({ email, password });
  tokenStore.set(session.accessToken);
  return session.user;
}

const loginAsAdmin = () => loginAs("admin@gamevault.ucn.cl", "ChangeMe123!");

describe("Adaptador mock de administración", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
  });

  it("exige sesión (401) y rol de administrador (403)", async () => {
    await expect(mockAdminService.listGames({ q: "", page: 1, size: 10 })).rejects.toMatchObject({ status: 401 });
    await loginAs("maria.torres@example.com", "Password123!");
    await expect(mockAdminService.listGames({ q: "", page: 1, size: 10 })).rejects.toMatchObject({ status: 403 });
    await expect(mockAdminService.listUsers({ page: 1, size: 10 })).rejects.toMatchObject({ status: 403 });
  });

  it("crea juegos y rechaza slugs repetidos o con formato inválido (422)", async () => {
    await loginAsAdmin();
    const game = await mockAdminService.createGame(NEW_GAME);
    expect(game).toMatchObject({ title: "Aurora Drift", isActive: true, deletedAt: null });
    expect(game.categories.map((category) => category.slug)).toEqual(["rpg"]);

    await expect(mockAdminService.createGame(NEW_GAME)).rejects.toMatchObject({ status: 422 });
    await expect(mockAdminService.createGame({ ...NEW_GAME, slug: "Con Espacios" })).rejects.toMatchObject({
      status: 422,
    });
    await expect(mockAdminService.createGame({ ...NEW_GAME, slug: "otro", basePrice: "0" })).rejects.toMatchObject({
      status: 422,
    });
    await expect(mockAdminService.createGame({ ...NEW_GAME, slug: "otro", title: " " })).rejects.toMatchObject({
      status: 422,
    });
  });

  it("el borrado lógico saca el juego de la tienda y restaurarlo lo devuelve", async () => {
    await loginAsAdmin();
    const { items } = await mockAdminService.listGames({ q: "crimson", page: 1, size: 10 });
    const crimson = items[0];

    await mockAdminService.deleteGame(crimson.id);
    expect((await mockAdminService.getGame(crimson.id)).deletedAt).not.toBeNull();
    await expect(mockCatalogService.getGame(crimson.slug)).rejects.toMatchObject({ status: 404 });

    await mockAdminService.restoreGame(crimson.id);
    expect((await mockCatalogService.getGame(crimson.slug)).title).toBe("Crimson Vanguard");
  });

  it("categorías: nombre único y restaurar tras eliminar", async () => {
    await loginAsAdmin();
    await expect(
      mockAdminService.createCategory({ name: "rpg", slug: "rpg-2", description: null }),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      mockAdminService.createCategory({ name: "Larga", slug: "larga", description: "x".repeat(501) }),
    ).rejects.toMatchObject({ status: 422 });

    const created = await mockAdminService.createCategory({ name: "Roguelike", slug: "roguelike", description: null });
    await mockAdminService.deleteCategory(created.id);
    expect((await mockAdminService.listCategories()).find((item) => item.id === created.id)?.deletedAt).not.toBeNull();
    await mockAdminService.restoreCategory(created.id);
    expect((await mockAdminService.listCategories()).find((item) => item.id === created.id)?.deletedAt).toBeNull();
  });

  it("suspende con motivo, filtra suspendidas y no permite suspenderse a sí mismo (409)", async () => {
    const admin = await loginAsAdmin();
    const { items } = await mockAdminService.listUsers({ page: 1, size: 50 });
    const maria = items.find((user) => user.email === "maria.torres@example.com")!;

    const suspended = await mockAdminService.suspendUser(maria.id, "Spam en reseñas.");
    expect(suspended).toMatchObject({ isSuspended: true, suspensionReason: "Spam en reseñas." });
    const onlySuspended = await mockAdminService.listUsers({ page: 1, size: 50, isSuspended: true });
    expect(onlySuspended.items.map((user) => user.id)).toContain(maria.id);

    await expect(mockAdminService.suspendUser(admin.id, "prueba")).rejects.toMatchObject({ status: 409 });
    await expect(mockAdminService.suspendUser(maria.id, "x".repeat(501))).rejects.toMatchObject({ status: 422 });
    expect((await mockAdminService.reactivateUser(maria.id)).isSuspended).toBe(false);
  });

  it("la popularidad respeta el límite y el período", async () => {
    await loginAsAdmin();
    const top = await mockAdminService.getPopularity({ from: null, to: null, limit: 2 });
    expect(top.topPurchased.length).toBeLessThanOrEqual(2);
    expect(top.topPurchased[0].count).toBeGreaterThanOrEqual(top.topPurchased.at(-1)!.count);

    const future = await mockAdminService.getPopularity({ from: "2030-01-01T00:00:00", to: null, limit: 10 });
    expect(future.topPurchased).toEqual([]);
    expect(future.topWishlisted).toEqual([]);
  });
});
