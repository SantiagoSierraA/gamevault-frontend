import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartView } from "@/app/(tienda)/carrito/cart-view";
import { Providers } from "@/app/providers";
import { cartTokenStore } from "@/lib/cart-token";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { mockOrderService } from "@/mocks/adapters/order.mock";
import { getMockDb, resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { OrderService } from "@/services/orders/order.service";

/** Confirmación simulada: revisión, procesamiento, sin envíos repetidos e idempotencia por intento. */

const CRIMSON = 1; // María ya lo compró
const IRON = 5; // 27990 → 20992.50 (−25 %)

function stubOrders(checkout: OrderService["checkout"]) {
  setServicesForTesting({ dataSource: "mock", orders: { ...mockOrderService, checkout } });
}

async function renderCartWith(gameId: number) {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
  await mockCartService.addItem(gameId);
  const user = userEvent.setup();
  render(
    <Providers>
      <CartView />
    </Providers>,
  );
  await user.click(await screen.findByRole("button", { name: "Continuar con la compra" }));
  expect(await screen.findByRole("heading", { name: "Revisa tu compra" })).toHaveFocus();
  return user;
}

describe("Confirmación de compra", () => {
  beforeEach(() => {
    resetMockDb();
    // Sin el carrito inicial de la cuenta.
    getMockDb().userCarts = {};
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
  });
  afterEach(() => setServicesForTesting(null));

  it("confirma la compra y muestra los datos devueltos por el servidor", async () => {
    stubOrders((key) => mockOrderService.checkout(key));
    const user = await renderCartWith(IRON);

    expect(screen.getByText("Compra simulada")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));

    expect(await screen.findByRole("heading", { name: "¡Compra confirmada!" })).toBeInTheDocument();
    expect(screen.getByText(/^GV-\d{8}-[0-9A-F]{8}$/)).toBeInTheDocument();
    // Precio de la línea y total pagado, tal como los devolvió el servidor.
    expect(screen.getAllByText("$20.993")).toHaveLength(2);
    expect(screen.getByText("Total pagado")).toBeInTheDocument();
    await expect(mockCartService.getCart()).resolves.toMatchObject({ items: [] });
  });

  it("deshabilita la confirmación mientras procesa: un doble clic envía una sola solicitud", async () => {
    let finish: () => void = () => undefined;
    const checkout = vi.fn<OrderService["checkout"]>(
      (key) => new Promise((resolve) => (finish = () => resolve(mockOrderService.checkout(key)))),
    );
    stubOrders(checkout);
    const user = await renderCartWith(IRON);

    const confirm = screen.getByRole("button", { name: "Confirmar compra" });
    await user.click(confirm);
    await user.click(confirm);

    expect(screen.getByRole("button", { name: /Procesando compra/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Volver al carrito" })).toBeDisabled();
    expect(checkout).toHaveBeenCalledTimes(1);
    finish();
    expect(await screen.findByRole("heading", { name: "¡Compra confirmada!" })).toBeInTheDocument();
  });

  it("tras una falla de red reintenta con la MISMA clave de idempotencia", async () => {
    const checkout = vi
      .fn<OrderService["checkout"]>()
      .mockRejectedValueOnce(AppError.network())
      .mockImplementation((key) => mockOrderService.checkout(key));
    stubOrders(checkout);
    const user = await renderCartWith(IRON);

    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
    expect(await screen.findByText("No pudimos confirmar la compra")).toBeInTheDocument();
    expect(screen.getByText(/Puedes reintentar sin riesgo/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar compra" }));
    expect(await screen.findByRole("heading", { name: "¡Compra confirmada!" })).toBeInTheDocument();
    expect(checkout.mock.calls[1][0]).toBe(checkout.mock.calls[0][0]);
  });

  it("si el servidor rechaza (409) muestra su motivo y no confirma nada", async () => {
    stubOrders((key) => mockOrderService.checkout(key));
    const user = await renderCartWith(CRIMSON);

    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
    expect(await screen.findByText("El servidor rechazó la compra")).toBeInTheDocument();
    expect(screen.getByText(/Ya posees 'Crimson Vanguard' en tu biblioteca\./)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "¡Compra confirmada!" })).not.toBeInTheDocument();
  });
});
