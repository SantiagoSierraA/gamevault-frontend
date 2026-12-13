import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/app/providers";
import { CartLink } from "@/components/cart/CartLink";
import { CartMergeNotice } from "@/components/cart/CartMergeNotice";
import { useSession } from "@/hooks/use-session";
import { cartTokenStore } from "@/lib/cart-token";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockCartService } from "@/mocks/adapters/cart.mock";
import { getMockDb, resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { CartService } from "@/services/cart/cart.service";

/** Fusión del carrito de invitado al iniciar sesión, según el contrato POST /cart/merge. */

const GLASS = 3;
const COPPER = 12;

function LoginButton() {
  const { login } = useSession();
  return (
    <button type="button" onClick={() => void login({ email: "maria.torres@example.com", password: "Password123!" })}>
      Entrar
    </button>
  );
}

function renderStore() {
  return render(
    <Providers>
      <CartLink />
      <CartMergeNotice />
      <LoginButton />
    </Providers>,
  );
}

/** María ya tiene Glass Kingdom en su cuenta; como invitada agrega Glass Kingdom y Copper Skies. */
async function prepareCarts() {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
  await mockCartService.addItem(GLASS);
  await mockAuthService.logout();
  tokenStore.clear();
  await mockCartService.addItem(GLASS);
  await mockCartService.addItem(COPPER);
}

describe("Fusión del carrito al iniciar sesión", () => {
  beforeEach(async () => {
    resetMockDb();
    // Sin el carrito inicial de la cuenta.
    getMockDb().userCarts = {};
    tokenStore.clear();
    cartTokenStore.clear();
    setMockScenario("normal");
    await prepareCarts();
  });
  afterEach(() => setServicesForTesting(null));

  it("suma el carrito de invitado sin duplicados y muestra el resultado del servidor", async () => {
    setServicesForTesting({ dataSource: "mock" });
    const user = userEvent.setup();
    renderStore();

    expect(await screen.findByRole("link", { name: "Carrito, 2 juegos" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Sumamos tu carrito de invitado a tu cuenta")).toBeInTheDocument();
    expect(screen.getByText(/Traías 2 juegos\. Ahora tu carrito tiene 2 juegos/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito, 2 juegos" })).toBeInTheDocument();
    expect(cartTokenStore.get()).toBeNull();
  });

  it("si la fusión falla conserva el carrito de invitado y permite reintentar", async () => {
    const merge = vi
      .fn<CartService["merge"]>()
      .mockRejectedValueOnce(AppError.network())
      .mockImplementation(() => mockCartService.merge());
    setServicesForTesting({ dataSource: "mock", cart: { ...mockCartService, merge } });
    const user = userEvent.setup();
    renderStore();

    await screen.findByRole("link", { name: "Carrito, 2 juegos" });
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("No pudimos sumar tu carrito de invitado")).toBeInTheDocument();
    expect(cartTokenStore.get()).not.toBeNull();
    // Mientras tanto se muestra el carrito de la cuenta (solo Glass Kingdom).
    expect(await screen.findByRole("link", { name: "Carrito, 1 juego" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Sumamos tu carrito de invitado a tu cuenta")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito, 2 juegos" })).toBeInTheDocument();
  });
});
