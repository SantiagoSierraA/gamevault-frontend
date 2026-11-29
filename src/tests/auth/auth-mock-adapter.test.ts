import { beforeEach, describe, expect, it } from "vitest";
import { isAppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { MOCK_VERIFICATION_CODE } from "@/mocks/data/users";
import { resetMockDb } from "@/mocks/db";
import { setMockScenario } from "@/mocks/scenarios";

/** Contrato AuthService cumplido por el adaptador mock (mismas reglas y códigos que el backend). */

async function expectAppError(promise: Promise<unknown>, status: number) {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught,
  );
  expect(isAppError(error)).toBe(true);
  expect(error).toMatchObject({ status });
  return error;
}

describe("Adaptador mock de autenticación", () => {
  beforeEach(() => {
    resetMockDb();
    tokenStore.clear();
    setMockScenario("normal");
  });

  it("inicia sesión con credenciales válidas y devuelve token y usuario", async () => {
    const session = await mockAuthService.login({
      email: "Maria.Torres@example.com",
      password: "Password123!",
    });
    expect(session.accessToken).toMatch(/^mock-token\./);
    expect(session.user).toMatchObject({ email: "maria.torres@example.com", role: "user", isVerified: true });
  });

  it("rechaza credenciales inválidas con 401", async () => {
    await expectAppError(
      mockAuthService.login({ email: "maria.torres@example.com", password: "incorrecta1" }),
      401,
    );
  });

  it("rechaza una cuenta suspendida con 403 y una sin verificar con 401", async () => {
    await expectAppError(
      mockAuthService.login({ email: "suspendido@example.com", password: "Password123!" }),
      403,
    );
    await expectAppError(
      mockAuthService.login({ email: "pendiente@example.com", password: "Password123!" }),
      401,
    );
  });

  it("recupera el perfil con me() y lo invalida tras logout (401)", async () => {
    const session = await mockAuthService.login({ email: "admin@gamevault.ucn.cl", password: "ChangeMe123!" });
    tokenStore.set(session.accessToken);
    await expect(mockAuthService.me()).resolves.toMatchObject({ role: "admin" });

    await mockAuthService.logout();
    await expectAppError(mockAuthService.me(), 401);
  });

  it("registra, verifica con el código y permite iniciar sesión", async () => {
    const result = await mockAuthService.register({
      fullName: "Nueva Persona",
      email: "nueva@example.com",
      password: "Clave12345",
    });
    expect(result.message).toMatch(/codigo/i);
    await expectAppError(mockAuthService.login({ email: "nueva@example.com", password: "Clave12345" }), 401);

    await mockAuthService.verify({ email: "nueva@example.com", code: MOCK_VERIFICATION_CODE });
    await expect(
      mockAuthService.login({ email: "nueva@example.com", password: "Clave12345" }),
    ).resolves.toHaveProperty("accessToken");
  });

  it("bloquea la verificación con 429 y Retry-After tras 5 códigos incorrectos", async () => {
    await mockAuthService.register({ fullName: "Bloqueo", email: "bloqueo@example.com", password: "Clave12345" });
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await expectAppError(mockAuthService.verify({ email: "bloqueo@example.com", code: "000000" }), 401);
    }
    const error = await expectAppError(
      mockAuthService.verify({ email: "bloqueo@example.com", code: MOCK_VERIFICATION_CODE }),
      429,
    );
    expect(error).toMatchObject({ code: "rate_limited" });
    expect((error as { retryAfterSeconds: number }).retryAfterSeconds).toBeGreaterThan(0);
  });

  it("responde lo mismo al registrar un correo existente (no revela cuentas)", async () => {
    const existing = await mockAuthService.register({
      fullName: "Otra",
      email: "maria.torres@example.com",
      password: "Clave12345",
    });
    const fresh = await mockAuthService.register({ fullName: "Otra", email: "otra@example.com", password: "Clave12345" });
    expect(existing.message).toBe(fresh.message);
  });

  it("aplica los escenarios controlados de red y error 500", async () => {
    setMockScenario("network_error");
    const network = await expectAppError(
      mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" }),
      0,
    );
    expect(network).toMatchObject({ kind: "network" });

    setMockScenario("server_error");
    await expectAppError(mockAuthService.login({ email: "maria.torres@example.com", password: "Password123!" }), 500);
  });
});
