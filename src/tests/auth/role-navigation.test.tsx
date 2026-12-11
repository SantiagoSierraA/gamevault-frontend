import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RoleGate } from "@/components/auth/RoleGate";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { SessionProvider } from "@/hooks/use-session";
import { AppError } from "@/lib/errors";
import { STORE_NAV, visibleNavItems } from "@/lib/navigation";
import { tokenStore } from "@/lib/token-store";
import { setServicesForTesting } from "@/services";
import type { AuthService } from "@/services/auth/auth.service";
import type { User } from "@/types/auth";

/** Navegación por rol y estados de error de la protección visual de rutas. */

vi.mock("next/navigation", () => ({ usePathname: () => "/admin" }));

const baseUser: User = {
  id: 1,
  email: "persona@example.com",
  fullName: "Persona",
  role: "user",
  isVerified: true,
  createdAt: "2026-11-01T10:00:00",
};

function stubAuth(me: AuthService["me"]) {
  const auth: AuthService = {
    register: vi.fn(),
    verify: vi.fn(),
    resendVerification: vi.fn(),
    login: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    me,
  };
  setServicesForTesting({ dataSource: "mock", auth });
}

function renderAdminGate({ withHeader = false } = {}) {
  return render(
    <SessionProvider>
      {withHeader && <AdminHeader />}
      <RoleGate roles={["admin"]}>
        <p>Panel secreto</p>
      </RoleGate>
    </SessionProvider>,
  );
}

describe("Navegación por rol", () => {
  beforeEach(() => tokenStore.clear());
  afterEach(() => setServicesForTesting(null));

  it("muestra el enlace de administración solo al rol admin", () => {
    const labels = (role: User["role"] | null) => visibleNavItems(STORE_NAV, role).map((item) => item.label);
    expect(labels(null)).not.toContain("Administración");
    expect(labels("user")).not.toContain("Administración");
    expect(labels("admin")).toContain("Administración");
  });

  it("sin sesión pide iniciar sesión (401) y conserva la ruta de retorno", async () => {
    stubAuth(vi.fn());
    renderAdminGate();
    expect(await screen.findByRole("heading", { name: "Inicia sesión para continuar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login?next=%2Fadmin");
    expect(screen.queryByText("Panel secreto")).not.toBeInTheDocument();
  });

  it("con rol usuario responde 403 y no muestra el contenido ni la navegación administrativa", async () => {
    tokenStore.set("token-usuario");
    stubAuth(vi.fn().mockResolvedValue(baseUser));
    renderAdminGate({ withHeader: true });
    expect(await screen.findByRole("heading", { name: /No tienes permiso/ })).toBeInTheDocument();
    expect(screen.queryByText("Panel secreto")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Usuarios" })).not.toBeInTheDocument();
  });

  it("con rol admin muestra el contenido", async () => {
    tokenStore.set("token-admin");
    stubAuth(vi.fn().mockResolvedValue({ ...baseUser, role: "admin" }));
    renderAdminGate({ withHeader: true });
    expect(await screen.findByText("Panel secreto")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Usuarios" }).length).toBeGreaterThan(0);
  });

  it("si el token guardado venció (401) cierra la sesión y descarta el token", async () => {
    tokenStore.set("token-vencido");
    stubAuth(vi.fn().mockRejectedValue(AppError.http(401, "Token invalido o expirado.")));
    renderAdminGate();
    expect(await screen.findByRole("heading", { name: "Inicia sesión para continuar" })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
  });

  it("ante una falla de red muestra un estado de error con reintento recuperable", async () => {
    tokenStore.set("token-admin");
    const me = vi
      .fn<AuthService["me"]>()
      .mockRejectedValueOnce(AppError.network())
      .mockResolvedValueOnce({ ...baseUser, role: "admin" });
    stubAuth(me);
    renderAdminGate();

    expect(await screen.findByRole("heading", { name: "No pudimos comprobar tu sesión" })).toBeInTheDocument();
    expect(screen.getByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
    expect(tokenStore.get()).toBe("token-admin");

    await userEvent.setup().click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Panel secreto")).toBeInTheDocument();
  });
});
