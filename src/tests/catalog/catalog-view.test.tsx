import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogView } from "@/app/(tienda)/catalogo/catalog-view";
import { Providers } from "@/app/providers";
import { AppError } from "@/lib/errors";
import { mockCatalogService } from "@/mocks/adapters/catalog.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { CatalogService } from "@/services/catalog/catalog.service";

/** Estados de la pantalla del catálogo: resultados, sin resultados, error recuperable. */

const navigation = vi.hoisted(() => ({ search: "", push: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/catalogo",
  useRouter: () => ({ push: navigation.push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

function stubCatalog(overrides: Partial<CatalogService> = {}) {
  setServicesForTesting({ dataSource: "mock", catalog: { ...mockCatalogService, ...overrides } });
}

function renderCatalog() {
  return render(
    <Providers>
      <CatalogView />
    </Providers>,
  );
}

describe("<CatalogView />", () => {
  beforeEach(() => {
    resetMockDb();
    setMockScenario("normal");
    navigation.search = "";
    navigation.push.mockReset();
  });
  afterEach(() => setServicesForTesting(null));

  it("muestra los resultados paginados y navega al combinar filtros", async () => {
    stubCatalog();
    const user = userEvent.setup();
    renderCatalog();

    expect(await screen.findByText("12 juegos encontrados")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(12);

    await user.click(await screen.findByRole("checkbox", { name: "RPG" }));
    expect(navigation.push).toHaveBeenLastCalledWith("/catalogo?categoria=rpg", { scroll: false });

    await user.type(screen.getByRole("searchbox"), "saga");
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    expect(navigation.push).toHaveBeenLastCalledWith("/catalogo?q=saga", { scroll: false });
  });

  it("sin resultados muestra el estado vacío, los criterios aplicados y permite restablecer", async () => {
    navigation.search = "?q=zzz&oferta=1&orden=title_asc";
    stubCatalog();
    const user = userEvent.setup();
    renderCatalog();

    expect(await screen.findByRole("heading", { name: "No encontramos juegos con esos criterios" })).toBeInTheDocument();
    const applied = screen.getByRole("region", { name: "Criterios aplicados" });
    expect(within(applied).getByText("Búsqueda: “zzz”")).toBeInTheDocument();
    expect(within(applied).getByText("Solo ofertas")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Restablecer filtros" })[0]);
    // Restablece los criterios pero conserva el orden elegido.
    expect(navigation.push).toHaveBeenLastCalledWith("/catalogo?orden=title_asc", { scroll: false });
  });

  it("ante una falla de red muestra un error recuperable y reintenta", async () => {
    const listGames = vi
      .fn<CatalogService["listGames"]>()
      .mockRejectedValueOnce(AppError.network())
      .mockImplementation((filters) => mockCatalogService.listGames(filters));
    stubCatalog({ listGames });
    const user = userEvent.setup();
    renderCatalog();

    expect(await screen.findByRole("heading", { name: "No pudimos cargar el catálogo" })).toBeInTheDocument();
    expect(screen.getByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("12 juegos encontrados")).toBeInTheDocument();
    expect(listGames).toHaveBeenCalledTimes(2);
  });

  it("no consulta un rango de precios inválido escrito en la URL", async () => {
    navigation.search = "?precio_min=30000&precio_max=1000";
    const listGames = vi.fn<CatalogService["listGames"]>();
    stubCatalog({ listGames });
    renderCatalog();

    expect(await screen.findByRole("heading", { name: "El rango de precio no es válido" })).toBeInTheDocument();
    expect(listGames).not.toHaveBeenCalled();
  });
});
