import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrderDetailView } from "@/app/(tienda)/compras/[id]/order-detail-view";
import OrdersLayout from "@/app/(tienda)/compras/layout";
import { OrdersView } from "@/app/(tienda)/compras/orders-view";
import { Providers } from "@/app/providers";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockOrderService } from "@/mocks/adapters/order.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { OrderService } from "@/services/orders/order.service";

/** Historial y detalle de compras: resultados, vacío, error y acceso. */

const navigation = vi.hoisted(() => ({ params: { id: "" }, search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/compras",
  useParams: () => navigation.params,
  useSearchParams: () => new URLSearchParams(navigation.search),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

function renderInLayout(children: ReactNode) {
  return render(
    <Providers>
      <OrdersLayout params={Promise.resolve({})}>{children}</OrdersLayout>
    </Providers>,
  );
}

async function loginAsMaria() {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
}

describe("Páginas de compras", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
    navigation.search = "";
    setServicesForTesting({ dataSource: "mock" });
  });
  afterEach(() => setServicesForTesting(null));

  it("sin sesión pide iniciar sesión y vuelve a /compras", async () => {
    renderInLayout(<OrdersView />);
    expect(await screen.findByRole("heading", { name: "Inicia sesión para continuar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login?next=%2Fcompras");
  });

  it("lista el historial propio del pedido más reciente al más antiguo", async () => {
    await loginAsMaria();
    renderInLayout(<OrdersView />);

    expect(await screen.findByText("2 compras")).toBeInTheDocument();
    const links = screen.getAllByRole("link", { name: /^Pedido GV-/ });
    expect(links.map((link) => link.textContent)).toEqual(["GV-20261021-5E6F7A8B", "GV-20261003-1A2B3C4D"]);
    expect(links[0]).toHaveAttribute("href", "/compras/GV-20261021-5E6F7A8B");
    expect(screen.getByText("$64.980")).toBeInTheDocument();
  });

  it("muestra el estado vacío cuando no hay compras", async () => {
    await loginAsMaria();
    setMockScenario("empty");
    renderInLayout(<OrdersView />);
    expect(await screen.findByRole("heading", { name: "Aún no tienes compras" })).toBeInTheDocument();
  });

  it("ante un error muestra un estado recuperable", async () => {
    await loginAsMaria();
    const listOrders = vi
      .fn<OrderService["listOrders"]>()
      .mockRejectedValueOnce(AppError.http(500, "boom"))
      .mockImplementation((page, size) => mockOrderService.listOrders(page, size));
    setServicesForTesting({ dataSource: "mock", orders: { ...mockOrderService, listOrders } });
    const user = userEvent.setup();
    renderInLayout(<OrdersView />);

    expect(await screen.findByRole("heading", { name: "No pudimos cargar tus compras" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("2 compras")).toBeInTheDocument();
  });

  it("muestra el detalle con los precios congelados de la compra", async () => {
    await loginAsMaria();
    navigation.params = { id: "GV-20261003-1A2B3C4D" };
    renderInLayout(<OrderDetailView />);

    expect(await screen.findByRole("heading", { name: /Pedido GV-20261003-1A2B3C4D/ })).toBeInTheDocument();
    const games = screen.getByRole("region", { name: "Juegos comprados" });
    expect(within(games).getByRole("link", { name: "Crimson Vanguard" })).toHaveAttribute("href", "/juegos/crimson-vanguard");
    expect(within(games).getByText("$34.990")).toBeInTheDocument();
    const amounts = screen.getByRole("region", { name: "Montos" });
    expect(within(amounts).getAllByText("$64.980")).toHaveLength(2);
    expect(screen.getByText(/Enviada a tu correo/)).toBeInTheDocument();
  });

  it("el pedido de otra persona se presenta como no encontrado (404)", async () => {
    await loginAsMaria();
    navigation.params = { id: "GV-20260915-9C0D1E2F" };
    renderInLayout(<OrderDetailView />);
    expect(await screen.findByRole("heading", { name: "No encontramos este pedido" })).toBeInTheDocument();
  });
});
