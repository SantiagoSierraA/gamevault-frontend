import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UsersView } from "@/app/admin/usuarios/users-view";
import { Providers } from "@/app/providers";
import { GameForm } from "@/components/admin/GameForm";
import { slugify, validateGameForm } from "@/lib/admin-validators";
import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAdminService } from "@/mocks/adapters/admin.mock";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";
import { setServicesForTesting } from "@/services";
import type { AdminService } from "@/services";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/usuarios",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

async function loginAs(email: string, password: string) {
  const session = await mockAuthService.login({ email, password });
  tokenStore.set(session.accessToken);
}

const VALID = {
  title: "Aurora Drift",
  slug: "aurora-drift",
  platform: "PC",
  basePrice: "12990",
  releaseDate: "",
  developer: "",
  publisher: "",
  description: "",
  categoryIds: "",
  isActive: "true" as const,
};

describe("Validación del formulario de juegos", () => {
  it("acepta un juego válido y genera slugs sin tildes", () => {
    expect(Object.values(validateGameForm(VALID)).filter(Boolean)).toEqual([]);
    expect(slugify("  Aurora Drift: Ñandú! ")).toBe("aurora-drift-nandu");
  });

  it("rechaza slug con mayúsculas, precio con 3 decimales o no positivo", () => {
    expect(validateGameForm({ ...VALID, slug: "Aurora Drift" }).slug).toMatch(/minúsculas/);
    expect(validateGameForm({ ...VALID, basePrice: "12.345" }).basePrice).toMatch(/2 decimales/);
    expect(validateGameForm({ ...VALID, basePrice: "0" }).basePrice).toMatch(/mayor que 0/);
    expect(validateGameForm({ ...VALID, title: "" }).title).toBe("Ingresa el título.");
  });
});

describe("Área administrativa", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
    setServicesForTesting({ dataSource: "mock" });
  });
  afterEach(() => setServicesForTesting(null));

  it("el formulario de juegos no envía si hay errores y muestra el 422 del slug en su campo", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValueOnce(AppError.http(422, "Ya existe un juego con ese slug."));
    render(<GameForm game={null} categories={[]} submitLabel="Crear juego" onSave={onSave} />);

    await user.click(screen.getByRole("button", { name: "Crear juego" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(await screen.findByText("Ingresa el título.")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Título/), "Crimson Vanguard");
    await user.tab();
    expect(screen.getByLabelText(/Slug/)).toHaveValue("crimson-vanguard");
    await user.type(screen.getByLabelText(/Plataforma/), "PC");
    await user.type(screen.getByLabelText(/Precio base/), "9990");
    await user.click(screen.getByRole("button", { name: "Crear juego" }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ slug: "crimson-vanguard", basePrice: "9990" }));
    expect(await screen.findByText("Ya existe un juego con ese slug.")).toBeInTheDocument();
  });

  it("suspender pide motivo y confirmación antes de llamar al servidor", async () => {
    await loginAs("admin@gamevault.ucn.cl", "ChangeMe123!");
    const suspendUser = vi.fn<AdminService["suspendUser"]>((id, reason) => mockAdminService.suspendUser(id, reason));
    setServicesForTesting({ dataSource: "mock", admin: { ...mockAdminService, suspendUser } });
    const user = userEvent.setup();
    render(
      <Providers>
        <UsersView />
      </Providers>,
    );

    await user.click(await screen.findByRole("button", { name: "Suspender a María Torres" }));
    const dialog = screen.getByRole("dialog", { name: /Suspender a María Torres/ });
    await user.click(within(dialog).getByRole("button", { name: "Suspender" }));
    expect(within(dialog).getByText("Indica el motivo de la suspensión.")).toBeInTheDocument();
    expect(suspendUser).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText(/Motivo/), "Spam en reseñas.");
    await user.click(within(dialog).getByRole("button", { name: "Suspender" }));

    expect(suspendUser).toHaveBeenCalledWith(expect.any(Number), "Spam en reseñas.");
    expect(await screen.findByText(/María Torres quedó suspendida/)).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Reactivar a María Torres" })).toBeInTheDocument();
  });

  it("muestra el 403 del servidor si la sesión no es de administrador", async () => {
    await loginAs("maria.torres@example.com", "Password123!");
    render(
      <Providers>
        <UsersView />
      </Providers>,
    );
    expect(await screen.findByRole("heading", { name: "No pudimos cargar los usuarios" })).toBeInTheDocument();
    expect(screen.getByText("Se requiere rol de administrador.")).toBeInTheDocument();
  });
});
