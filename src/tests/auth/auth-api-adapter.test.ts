import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFieldErrors, getUserMessage, isAppError } from "@/lib/errors";
import { setFetchImplementation } from "@/lib/http";
import { SESSION_EXPIRED_EVENT, tokenStore } from "@/lib/token-store";
import { apiAuthService } from "@/services/auth/auth.api";

/**
 * Contrato del adaptador api frente al backend FastAPI: rutas, cuerpo enviado, mapeo de la
 * respuesta y normalización del sobre de error `{ error: { code, message, details }, request_id }`.
 */

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

describe("Adaptador api de autenticación", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
    tokenStore.clear();
  });

  afterEach(() => setFetchImplementation(null));

  it("envía POST /auth/login con el correo normalizado y mapea la respuesta", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        access_token: "jwt-123",
        token_type: "bearer",
        user: {
          id: 7,
          email: "ana@example.com",
          full_name: "Ana Rojas",
          role: "admin",
          is_verified: true,
          created_at: "2026-11-01T10:00:00",
        },
      }),
    );

    const session = await apiAuthService.login({ email: "  Ana@Example.com ", password: "Clave12345" });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/auth/login");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ email: "ana@example.com", password: "Clave12345" });
    expect(session).toEqual({
      accessToken: "jwt-123",
      user: {
        id: 7,
        email: "ana@example.com",
        fullName: "Ana Rojas",
        role: "admin",
        isVerified: true,
        createdAt: "2026-11-01T10:00:00",
      },
    });
  });

  it("adjunta el Bearer en /auth/me y avisa sesión expirada ante un 401", async () => {
    tokenStore.set("jwt-viejo");
    const onExpired = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: { code: "unauthorized", message: "Token invalido o expirado.", details: null },
        request_id: "abc123",
      }),
    );

    const error = await apiAuthService.me().catch((caught: unknown) => caught);

    const headers = fetchMock.mock.calls[0][1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer jwt-viejo");
    expect(error).toMatchObject({ status: 401, code: "unauthorized", requestId: "abc123" });
    expect(onExpired).toHaveBeenCalledTimes(1);
    window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  });

  it("normaliza un 422 con detalles por campo y un 429 con Retry-After", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(422, {
        error: {
          code: "validation_error",
          message: "Datos de entrada invalidos.",
          details: [{ loc: ["body", "password"], msg: "Value error, La contrasena debe combinar letras y numeros." }],
        },
        request_id: "r1",
      }),
    );
    const validation = await apiAuthService
      .register({ fullName: "Ana", email: "ana@example.com", password: "solo-letras" })
      .catch((caught: unknown) => caught);
    expect(getFieldErrors(validation)).toEqual({ password: "La contrasena debe combinar letras y numeros." });

    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        429,
        { error: { code: "rate_limited", message: "Demasiadas solicitudes.", details: null }, request_id: "r2" },
        { "Retry-After": "60" },
      ),
    );
    const limited = await apiAuthService.resendVerification("ana@example.com").catch((caught: unknown) => caught);
    expect(limited).toMatchObject({ status: 429, retryAfterSeconds: 60 });
    expect(getUserMessage(limited)).toMatch(/1 minuto/);
  });

  it("convierte una falla de red en un AppError de tipo network", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const error = await apiAuthService
      .login({ email: "ana@example.com", password: "Clave12345" })
      .catch((caught: unknown) => caught);
    expect(isAppError(error)).toBe(true);
    expect(error).toMatchObject({ kind: "network", status: 0 });
    expect(getUserMessage(error)).toMatch(/No se pudo conectar/);
  });

  it("no oculta un 500: entrega un mensaje genérico sin detalles internos", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(500, {
        error: { code: "internal_error", message: "Traceback: KeyError en auth_service.py", details: null },
        request_id: "r3",
      }),
    );
    const error = await apiAuthService.login({ email: "a@b.cl", password: "x" }).catch((caught: unknown) => caught);
    expect(error).toMatchObject({ status: 500, requestId: "r3" });
    expect(getUserMessage(error)).not.toMatch(/Traceback/);
  });
});
