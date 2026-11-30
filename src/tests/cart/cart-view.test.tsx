import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartView } from "@/app/(tienda)/carrito/cart-view";
import { Providers } from "@/app/providers";
import { cartTokenStore } from "@/lib/cart-token";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { CartService } from "@/services/cart/cart.service";

/** Pantalla del carrito de invitado: totales del servidor, quitar, vaciar y estados. */

function renderCart() {
  return render(
    <Providers>
      <CartView />
    </Providers>,
  );
}

describe("<CartView />", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
    setServicesForTesting({ dataSource: "mock" });
  });
  afterEach(() => setServicesForTesting(null));

  it("muestra el estado vacío con acceso al catálogo", async () => {
    renderCart();
    expect(await screen.findByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir al catálogo" })).toHaveAttribute("href", "/catalogo");
  });

  it("lista los juegos con subtotal, descuento y total del servidor, y permite quitar uno", async () => {
    await mockCartService.addItem(1); // Crimson Vanguard 29990 → 23992
    await mockCartService.addItem(3); // Glass Kingdom 34990
    const user = userEvent.setup();
    renderCart();

    const summary = await screen.findByRole("region", { name: "Resumen" });
    expect(within(summary).getByText("$64.980")).toBeInTheDocument();
    expect(within(summary).getByText("−$5.998")).toBeInTheDocument();
    expect(within(summary).getByText("$58.982")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión para comprar" })).toHaveAttribute(
      "href",
      "/login?next=%2Fcarrito",
    );

    await user.click(screen.getByRole("button", { name: "Quitar Crimson Vanguard del carrito" }));
    expect(await screen.findByText("Quitaste Crimson Vanguard del carrito.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Crimson Vanguard" })).not.toBeInTheDocument();
    expect(within(summary).getAllByText("$34.990")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Tu carrito" })).toHaveFocus();
  });

  it("vacía el carrito después de confirmar", async () => {
    await mockCartService.addItem(1);
    const user = userEvent.setup();
    renderCart();

    await user.click(await screen.findByRole("button", { name: "Vaciar carrito" }));
    const dialog = await screen.findByRole("dialog", { name: "¿Vaciar el carrito?" });
    await user.click(within(dialog).getByRole("button", { name: "Vaciar carrito" }));

    expect(await screen.findByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });

  it("ante un error al cargar muestra un estado recuperable", async () => {
    const getCart = vi
      .fn<CartService["getCart"]>()
      .mockRejectedValueOnce(AppError.http(500, "boom"))
      .mockImplementation(() => mockCartService.getCart());
    setServicesForTesting({ dataSource: "mock", cart: { ...mockCartService, getCart } });
    const user = userEvent.setup();
    renderCart();

    expect(await screen.findByRole("heading", { name: "No pudimos cargar tu carrito" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });
});
