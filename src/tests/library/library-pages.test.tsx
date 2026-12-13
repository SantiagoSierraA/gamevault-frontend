import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LibraryView } from "@/app/(tienda)/biblioteca/library-view";
import { Providers } from "@/app/providers";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { AppError, getUserMessage } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { mockReviewService } from "@/mocks/adapters/review.mock";
import { mockWishlistService } from "@/mocks/adapters/wishlist.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { ReviewService } from "@/services/reviews/review.service";
import type { WishlistService } from "@/services/wishlist/wishlist.service";

vi.mock("next/navigation", () => ({
  usePathname: () => "/juegos/frostwood-tales",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

async function loginAsMaria() {
  const session = await mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" });
  tokenStore.set(session.accessToken);
}

describe("Biblioteca y personalización", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
    setServicesForTesting({ dataSource: "mock" });
  });
  afterEach(() => setServicesForTesting(null));

  it("muestra una vista útil cuando la biblioteca está vacía", async () => {
    await loginAsMaria();
    setMockScenario("empty");
    render(
      <Providers>
        <LibraryView />
      </Providers>,
    );
    expect(await screen.findByRole("heading", { name: "Tu biblioteca está vacía" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar catálogo" })).toHaveAttribute("href", "/catalogo");
  });

  it("marca el deseado al instante y lo revierte si el servidor falla", async () => {
    await loginAsMaria();
    let rejectAdd: (error: AppError) => void = () => {};
    const add = vi.fn<WishlistService["add"]>(
      () =>
        new Promise((_, reject) => {
          rejectAdd = reject;
        }),
    );
    setServicesForTesting({ dataSource: "mock", wishlist: { ...mockWishlistService, add } });
    const user = userEvent.setup();
    render(
      <Providers>
        <WishlistButton gameId={12} title="Copper Skies" />
      </Providers>,
    );

    const button = await screen.findByRole("button", { name: "Agregar a deseados" });
    await vi.waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");

    const serverError = AppError.http(500, "boom");
    rejectAdd(serverError);
    expect(await screen.findByText(getUserMessage(serverError))).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("si el servidor rechaza la reseña muestra el motivo y conserva lo escrito", async () => {
    await loginAsMaria();
    const createReview = vi
      .fn<ReviewService["createReview"]>()
      .mockRejectedValue(AppError.http(409, "Ya resenaste este juego. Edita tu resena existente.", { code: "conflict" }));
    setServicesForTesting({ dataSource: "mock", reviews: { ...mockReviewService, createReview } });
    const user = userEvent.setup();
    render(
      <Providers>
        <ReviewForm gameId={4} title="Frostwood Tales" onPublished={vi.fn()} />
      </Providers>,
    );

    await user.click(await screen.findByRole("radio", { name: "4 estrellas" }));
    await user.type(screen.getByRole("textbox", { name: /Comentario/ }), "Muy buen ambiente.");
    await user.click(screen.getByRole("button", { name: "Publicar reseña" }));

    expect(await screen.findByText("Ya resenaste este juego. Edita tu resena existente.")).toBeInTheDocument();
    expect(createReview).toHaveBeenCalledWith(4, { rating: 4, comment: "Muy buen ambiente." });
    expect(screen.getByRole("textbox", { name: /Comentario/ })).toHaveValue("Muy buen ambiente.");
    expect(screen.getByRole("radio", { name: "4 estrellas" })).toBeChecked();
  });

  it("sin el juego en la biblioteca explica por qué no se puede reseñar", async () => {
    await loginAsMaria();
    render(
      <Providers>
        <ReviewForm gameId={12} title="Copper Skies" onPublished={vi.fn()} />
      </Providers>,
    );
    expect(await screen.findByText("Aún no puedes reseñar este juego")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Publicar reseña" })).not.toBeInTheDocument();
  });
});
