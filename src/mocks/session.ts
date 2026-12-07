import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import type { MockUserRecord } from "@/mocks/data/users";
import { getMockDb } from "@/mocks/db";

/**
 * Resolución de la persona autenticada en el modo mock, con las mismas reglas que
 * get_current_user / get_optional_current_user del backend.
 */

/** Exige sesión: 401 sin token, revocado, vencido o sin verificar; 403 si está suspendida. */
export function requireMockUser(): MockUserRecord {
  const token = tokenStore.get();
  if (!token) throw AppError.http(401, "Se requiere autenticacion.", { code: "unauthorized" });
  const db = getMockDb();
  if (db.revokedTokens.includes(token)) {
    throw AppError.http(401, "La sesion fue cerrada. Inicia sesion nuevamente.", {
      code: "unauthorized",
    });
  }
  const record = db.tokens[token];
  if (!record || record.expiresAt < Date.now()) {
    throw AppError.http(401, "Token invalido o expirado.", { code: "unauthorized" });
  }
  const user = db.users.find((candidate) => candidate.id === record.userId);
  if (!user) throw AppError.http(401, "Usuario no encontrado.", { code: "unauthorized" });
  if (!user.isVerified) {
    throw AppError.http(401, "Debes verificar tu cuenta antes de continuar.", {
      code: "unauthorized",
    });
  }
  if (user.isSuspended) {
    throw AppError.http(403, "Tu cuenta ha sido suspendida.", { code: "forbidden" });
  }
  return user;
}

/**
 * Sesión opcional: sin token se trata como invitado (null). Un token presente pero inválido
 * se rechaza con 401, igual que el backend (no se degrada a invitado).
 */
export function optionalMockUser(): MockUserRecord | null {
  return tokenStore.get() ? requireMockUser() : null;
}

/** Como require_admin: 403 si la cuenta no es admin. */
export function requireMockAdmin(): MockUserRecord {
  const user = requireMockUser();
  if (user.role !== "admin") {
    throw AppError.http(403, "Se requiere rol de administrador.", { code: "forbidden" });
  }
  return user;
}
