import { AppError } from "@/lib/errors";
import { tokenStore } from "@/lib/token-store";
import { normalizeEmail, validateNewPassword } from "@/lib/validators";
import type { MockUserRecord } from "@/mocks/data/users";
import { MOCK_VERIFICATION_CODE } from "@/mocks/data/users";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { simulateRequest } from "@/mocks/runtime";
import type { AuthService } from "@/services/auth/auth.service";
import type { User } from "@/types/auth";

/**
 * Adaptador mock del contrato AuthService. Replica las reglas y mensajes del backend
 * (app/services/auth_service.py) para que la interfaz se comporte igual en ambos modos,
 * pero NO acredita seguridad real: todo ocurre en el navegador.
 */

const TOKEN_TTL_MS = 60 * 60 * 1000; // 60 minutos, como ACCESS_TOKEN_EXPIRE_MINUTES
const CODE_TTL_MS = 15 * 60 * 1000; // VERIFICATION_CODE_TTL_MINUTES
const MAX_ATTEMPTS = 5; // VERIFICATION_MAX_ATTEMPTS
const BLOCK_MS = 30 * 60 * 1000; // VERIFICATION_BLOCK_MINUTES
const RESEND_COOLDOWN_MS = 60 * 1000; // VERIFICATION_RESEND_COOLDOWN_SECONDS

const REGISTER_MESSAGE =
  "Si el correo puede registrarse, te enviamos un codigo para verificar la cuenta.";
const RESEND_MESSAGE =
  "Si la cuenta existe y esta pendiente de verificacion, se envio un nuevo codigo. " +
  "Si no llega, espera un minuto antes de pedirlo otra vez.";
const INVALID_CODE_MESSAGE = "Codigo de verificacion invalido o expirado.";
const BLOCKED_MESSAGE =
  "Demasiados intentos fallidos. La verificacion de esta cuenta esta bloqueada temporalmente.";

function toUser(record: MockUserRecord): User {
  return {
    id: record.id,
    email: record.email,
    fullName: record.fullName,
    role: record.role,
    isVerified: record.isVerified,
    createdAt: record.createdAt,
  };
}

function findByEmail(email: string): MockUserRecord | undefined {
  const normalized = normalizeEmail(email);
  return getMockDb().users.find((user) => user.email === normalized);
}

function issueVerification(email: string): void {
  const db = getMockDb();
  const now = Date.now();
  const previous = db.verifications[email];
  db.verifications[email] = {
    code: MOCK_VERIFICATION_CODE,
    expiresAt: now + CODE_TTL_MS,
    failedAttempts: 0,
    blockedUntil: previous?.blockedUntil ?? null,
    lastSentAt: now,
  };
}

function validationError(field: string, message: string): AppError {
  return AppError.http(422, "Datos de entrada invalidos.", {
    code: "validation_error",
    details: [{ loc: ["body", field], msg: message, type: "value_error" }],
  });
}

function randomId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Resuelve la persona dueña del token guardado, con las mismas reglas que get_current_user. */
function currentUserRecord(): MockUserRecord {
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

export const mockAuthService: AuthService = {
  async register(input) {
    await simulateRequest();
    const passwordError = validateNewPassword(input.password);
    if (passwordError) throw validationError("password", passwordError);
    if (!input.fullName.trim()) throw validationError("full_name", "Ingresa tu nombre.");

    const email = normalizeEmail(input.email);
    const db = getMockDb();
    if (!findByEmail(email)) {
      db.users.push({
        id: Math.max(0, ...db.users.map((user) => user.id)) + 1,
        email,
        password: input.password,
        fullName: input.fullName.trim(),
        role: "user",
        isVerified: false,
        isSuspended: false,
        createdAt: new Date().toISOString().slice(0, 19),
      });
      issueVerification(email);
      saveMockDb();
    }
    // Misma respuesta exista o no la cuenta (no revela qué correos están registrados).
    return { message: REGISTER_MESSAGE };
  },

  async verify(input) {
    await simulateRequest();
    const email = normalizeEmail(input.email);
    const db = getMockDb();
    const user = findByEmail(email);
    const record = db.verifications[email];
    const now = Date.now();

    if (record?.blockedUntil && record.blockedUntil > now) {
      throw AppError.http(429, BLOCKED_MESSAGE, {
        code: "rate_limited",
        retryAfterSeconds: Math.ceil((record.blockedUntil - now) / 1000),
      });
    }
    if (!user || user.isVerified || !record) {
      throw AppError.http(401, INVALID_CODE_MESSAGE, { code: "unauthorized" });
    }
    if (record.code !== input.code.trim() || record.expiresAt < now) {
      record.failedAttempts += 1;
      if (record.failedAttempts >= MAX_ATTEMPTS) {
        record.blockedUntil = now + BLOCK_MS;
        record.failedAttempts = 0;
      }
      saveMockDb();
      throw AppError.http(401, INVALID_CODE_MESSAGE, { code: "unauthorized" });
    }

    user.isVerified = true;
    delete db.verifications[email];
    saveMockDb();
    return { message: "Cuenta verificada correctamente." };
  },

  async resendVerification(email) {
    await simulateRequest();
    const normalized = normalizeEmail(email);
    const user = findByEmail(normalized);
    const record = getMockDb().verifications[normalized];
    const coolingDown = record && Date.now() - record.lastSentAt < RESEND_COOLDOWN_MS;
    if (user && !user.isVerified && !coolingDown) {
      issueVerification(normalized);
      saveMockDb();
    }
    return { message: RESEND_MESSAGE };
  },

  async login(input) {
    await simulateRequest();
    const user = findByEmail(input.email);
    if (!user || user.password !== input.password) {
      throw AppError.http(401, "Credenciales invalidas.", { code: "unauthorized" });
    }
    if (!user.isVerified) {
      throw AppError.http(401, "Debes verificar tu cuenta antes de iniciar sesion.", {
        code: "unauthorized",
      });
    }
    if (user.isSuspended) {
      throw AppError.http(403, "Tu cuenta ha sido suspendida.", { code: "forbidden" });
    }
    const db = getMockDb();
    const accessToken = `mock-token.${user.id}.${randomId()}`;
    db.tokens[accessToken] = { userId: user.id, expiresAt: Date.now() + TOKEN_TTL_MS };
    saveMockDb();
    return { accessToken, user: toUser(user) };
  },

  async logout() {
    await simulateRequest();
    const token = tokenStore.get();
    if (!token) throw AppError.http(401, "Se requiere autenticacion.", { code: "unauthorized" });
    const db = getMockDb();
    if (!db.revokedTokens.includes(token)) db.revokedTokens.push(token);
    delete db.tokens[token];
    saveMockDb();
  },

  async me() {
    await simulateRequest({ authenticated: true });
    return toUser(currentUserRecord());
  },
};
