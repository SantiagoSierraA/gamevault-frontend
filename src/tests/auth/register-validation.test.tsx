import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { validateRegister, validateNewPassword, safeNextPath } from "@/lib/validators";

/** Validación del formulario de registro (reglas del contrato del backend). */

describe("Validadores de registro", () => {
  it("exige letras y números, largo mínimo y límite de 72 bytes en la contraseña", () => {
    expect(validateNewPassword("corta1")).toMatch(/al menos 8/);
    expect(validateNewPassword("sololetras")).toMatch(/letras y números/);
    expect(validateNewPassword("12345678")).toMatch(/letras y números/);
    expect(validateNewPassword("ñ".repeat(36) + "a1")).toMatch(/demasiado larga/);
    expect(validateNewPassword("Clave12345")).toBeUndefined();
  });

  it("detecta correo inválido y contraseñas que no coinciden", () => {
    const errors = validateRegister({
      fullName: "Ana",
      email: "ana@",
      password: "Clave12345",
      confirmPassword: "Clave54321",
    });
    expect(errors.email).toBeDefined();
    expect(errors.confirmPassword).toBe("Las contraseñas no coinciden.");
    expect(errors.password).toBeUndefined();
  });

  it("solo acepta rutas internas como destino de retorno", () => {
    expect(safeNextPath("/compras")).toBe("/compras");
    expect(safeNextPath("https://malicioso.com")).toBe("/");
    expect(safeNextPath("//malicioso.com")).toBe("/");
  });
});

describe("<RegisterForm />", () => {
  it("muestra los errores, enfoca el primer campo inválido y no envía", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RegisterForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(onSubmit).not.toHaveBeenCalled();
    const name = screen.getByLabelText(/Nombre completo/);
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveFocus();
    expect(screen.getByText("Ingresa tu nombre.")).toBeInTheDocument();
    expect(screen.getByText("Repite la contraseña.")).toBeInTheDocument();
  });

  it("envía los datos válidos y conserva lo ingresado si el servidor rechaza", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue({
      formError: "Hiciste demasiadas solicitudes.",
    });
    render(<RegisterForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Nombre completo/), "Ana Rojas");
    await user.type(screen.getByLabelText(/Correo electrónico/), "ana@example.com");
    await user.type(screen.getByLabelText(/^Contraseña/), "Clave12345");
    await user.type(screen.getByLabelText(/Confirmar contraseña/), "Clave12345");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: "Ana Rojas",
      email: "ana@example.com",
      password: "Clave12345",
      confirmPassword: "Clave12345",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Hiciste demasiadas solicitudes.");
    expect(screen.getByLabelText(/Correo electrónico/)).toHaveValue("ana@example.com");
  });
});
