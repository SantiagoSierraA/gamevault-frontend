import { beforeEach, describe, expect, it } from "vitest";
import { cartTokenStore } from "@/lib/cart-token";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { mockOrderService } from "@/mocks/adapters/order.mock";
import { getMockDb, resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";

/** Contrato OrderService cumplido por el adaptador mock (reglas de order_service del backend). */

const CRIMSON = 1; // María ya lo compró
const IRON = 5; // oferta vigente −25 %: 27990 → 20992.50
const COPPER = 12; // 17990

async function login(email: string, password: string) {
  const session = await mockAuthService.login({ email, password });
  tokenStore.set(session.accessToken);
}

const loginAsMaria = () => login("maria.torres@example.com", "Password123!");

describe("Adaptador mock de compras", () => {
  beforeEach(() => {
    resetMockDb();
    // Sin el carrito inicial de la cuenta.
    getMockDb().userCarts = {};
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
  });

  it("exige sesión para comprar y ver pedidos (401)", async () => {
    await expect(mockOrderService.checkout("k1")).rejects.toMatchObject({ status: 401 });
    await expect(mockOrderService.listOrders(1, 10)).rejects.toMatchObject({ status: 401 });
  });

  it("confirma la compra con precios del servidor, vacía el carrito y congela los montos", async () => {
    await loginAsMaria();
    await mockCartService.addItem(IRON);
    await mockCartService.addItem(COPPER);

    const order = await mockOrderService.checkout("intento-1");

    expect(order.orderCode).toMatch(/^GV-\d{8}-[0-9A-F]{8}$/);
    expect(order).toMatchObject({
      status: "paid",
      subtotal: "45980.00",
      discountTotal: "6997.50",
      total: "38982.50",
      receiptSentAt: null,
    });
    expect(order.items[0]).toMatchObject({ titleSnapshot: "Iron Circuit", unitPrice: "27990.00", finalPrice: "20992.50" });
    await expect(mockCartService.getCart()).resolves.toMatchObject({ items: [] });
  });

  it("es idempotente: repetir la misma clave devuelve la misma orden sin comprar dos veces", async () => {
    await loginAsMaria();
    await mockCartService.addItem(COPPER);
    const first = await mockOrderService.checkout("doble-clic");
    const second = await mockOrderService.checkout("doble-clic");

    expect(second.orderCode).toBe(first.orderCode);
    const history = await mockOrderService.listOrders(1, 20);
    expect(history.total).toBe(3); // 2 del seed + 1 nueva
  });

  it("rechaza un carrito vacío (422) y un juego ya comprado (409) sin crear la orden", async () => {
    await loginAsMaria();
    await expect(mockOrderService.checkout("vacio")).rejects.toMatchObject({ status: 422 });

    await mockCartService.addItem(CRIMSON);
    await expect(mockOrderService.checkout("repetido")).rejects.toMatchObject({
      status: 409,
      message: "Ya posees 'Crimson Vanguard' en tu biblioteca.",
    });
    await expect(mockCartService.getCart()).resolves.toMatchObject({ items: [{ gameId: CRIMSON }] });
  });

  it("lista el historial propio del más nuevo al más antiguo, paginado", async () => {
    await loginAsMaria();
    const page = await mockOrderService.listOrders(1, 1);
    expect(page).toMatchObject({ page: 1, size: 1, total: 2, pages: 2 });
    expect(page.items[0]).toEqual({
      orderCode: "GV-20261021-5E6F7A8B",
      status: "paid",
      subtotal: "24990.00",
      discountTotal: "0.00",
      total: "24990.00",
      createdAt: "2026-10-21T22:40:00",
      paidAt: "2026-10-21T22:40:00",
    });
  });

  it("la orden de otra persona responde 404, pero un admin puede verla", async () => {
    await loginAsMaria();
    await expect(mockOrderService.getOrder("GV-20260915-9C0D1E2F")).rejects.toMatchObject({ status: 404 });
    await expect(mockOrderService.getOrder("GV-20261003-1A2B3C4D")).resolves.toMatchObject({
      items: [{ titleSnapshot: "Crimson Vanguard" }, { titleSnapshot: "Glass Kingdom" }],
    });

    await login("admin@gamevault.ucn.cl", "ChangeMe123!");
    await expect(mockOrderService.getOrder("GV-20261003-1A2B3C4D")).resolves.toHaveProperty("orderCode");
  });

  it("el escenario de listas vacías responde un historial sin pedidos", async () => {
    await loginAsMaria();
    setMockScenario("empty");
    await expect(mockOrderService.listOrders(1, 10)).resolves.toEqual({ items: [], page: 1, size: 10, total: 0, pages: 0 });
  });
});
