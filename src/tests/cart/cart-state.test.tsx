import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/app/providers";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { CartLink } from "@/components/cart/CartLink";
import { cartTokenStore } from "@/lib/cart-token";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { CartService } from "@/services/cart/cart.service";

/** Carrito de invitado compartido por la tienda: agregar desde un botón actualiza la cabecera. */

function renderStore() {
  return render(
    <Providers>
      <CartLink />
      <AddToCartButton gameId={1} title="Crimson Vanguard" />
    </Providers>,
  );
}

describe("Estado del carrito de invitado", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
  });
  afterEach(() => setServicesForTesting(null));

  it("agrega un juego sin sesión, actualiza el contador y ofrece ver el carrito", async () => {
    setServicesForTesting({ dataSource: "mock" });
    const user = userEvent.setup();
    renderStore();

    expect(await screen.findByRole("link", { name: "Carrito, 0 juegos" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Agregar al carrito" }));

    expect(await screen.findByRole("link", { name: "Carrito, 1 juego" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /En el carrito/ })).toHaveAttribute("href", "/carrito");
    expect(screen.getByText("Crimson Vanguard se agregó al carrito.")).toBeInTheDocument();
    expect(cartTokenStore.get()).not.toBeNull();
  });

  it("se mantiene al recargar: vuelve a leer el carrito con el token guardado", async () => {
    await mockCartService.addItem(1);
    setServicesForTesting({ dataSource: "mock" });
    renderStore();

    expect(await screen.findByRole("link", { name: "Carrito, 1 juego" })).toBeInTheDocument();
  });

  it("si el servidor rechaza la operación muestra el motivo y no cambia el carrito", async () => {
    const addItem = vi.fn<CartService["addItem"]>().mockRejectedValue(AppError.http(404, "Juego no encontrado."));
    setServicesForTesting({ dataSource: "mock", cart: { ...mockCartService, addItem } });
    const user = userEvent.setup();
    renderStore();

    await user.click(await screen.findByRole("button", { name: "Agregar al carrito" }));
    expect(await screen.findByText("Juego no encontrado.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito, 0 juegos" })).toBeInTheDocument();
  });
});
