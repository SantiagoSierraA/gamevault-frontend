import { beforeEach, describe, expect, it } from "vitest";
import { cartTokenStore } from "@/lib/cart-token";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { getMockDb, resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";

/** Contrato CartService cumplido por el adaptador mock (reglas de cart_service del backend). */

const CRIMSON = 1; // oferta vigente −20 %: 29990 → 23992
const GLASS = 3; // sin oferta vigente: 34990
const COPPER = 12; // 17990

async function loginAsMaria() {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
}

describe("Adaptador mock del carrito", () => {
  beforeEach(() => {
    resetMockDb();
    // Sin el carrito inicial de la cuenta.
    getMockDb().userCarts = {};
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
  });

  it("un invitado sin carrito ve un carrito vacío y no se le crea token al solo leer", async () => {
    await expect(mockCartService.getCart()).resolves.toEqual({
      items: [],
      subtotal: "0.00",
      discountTotal: "0.00",
      total: "0.00",
    });
    expect(cartTokenStore.get()).toBeNull();
  });

  it("al agregar crea el carrito de invitado, guarda el token y no duplica juegos", async () => {
    await mockCartService.addItem(CRIMSON);
    const token = cartTokenStore.get();
    expect(token).not.toBeNull();

    const cart = await mockCartService.addItem(CRIMSON);
    expect(cart.items).toHaveLength(1);
    expect(cartTokenStore.get()).toBe(token);
  });

  it("calcula subtotal, descuento y total como el servidor", async () => {
    await mockCartService.addItem(CRIMSON);
    const cart = await mockCartService.addItem(GLASS);
    expect(cart).toMatchObject({ subtotal: "64980.00", discountTotal: "5998.00", total: "58982.00" });
    expect(cart.items[0]).toMatchObject({ title: "Crimson Vanguard", finalPrice: "23992.00", hasActiveOffer: true });
  });

  it("quita juegos, vacía el carrito y responde 404 para un juego inexistente", async () => {
    await mockCartService.addItem(CRIMSON);
    await mockCartService.addItem(GLASS);
    const afterRemove = await mockCartService.removeItem(CRIMSON);
    expect(afterRemove.items.map((item) => item.gameId)).toEqual([GLASS]);

    await mockCartService.clear();
    await expect(mockCartService.getCart()).resolves.toMatchObject({ items: [], total: "0.00" });
    await expect(mockCartService.addItem(999)).rejects.toMatchObject({ status: 404 });
  });

  it("fusiona el carrito de invitado con el de la cuenta sin duplicar y descarta el token", async () => {
    await loginAsMaria();
    await mockCartService.addItem(GLASS);
    tokenStore.clear();

    await mockCartService.addItem(GLASS);
    await mockCartService.addItem(COPPER);
    await loginAsMaria();
    const merged = await mockCartService.merge();

    expect(merged.items.map((item) => item.gameId)).toEqual([GLASS, COPPER]);
    expect(cartTokenStore.get()).toBeNull();
  });

  it("la fusión exige sesión (401) y sin carrito de invitado no es un error", async () => {
    await expect(mockCartService.merge()).rejects.toMatchObject({ status: 401 });
    await loginAsMaria();
    await expect(mockCartService.merge()).resolves.toMatchObject({ items: [] });
  });
});
