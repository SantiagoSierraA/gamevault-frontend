import { readJson, removeItem, STORAGE_KEYS, writeJson } from "@/lib/storage";
import { MOCK_USERS, type MockUserRecord } from "@/mocks/data/users";

/**
 * "Base de datos" del modo mock. Vive en memoria y se respalda en localStorage para que la
 * demostración sobreviva a una recarga. Puede restablecerse a los datos iniciales.
 * NO representa persistencia real: eso solo lo demuestra el backend FastAPI.
 */

export interface MockVerificationRecord {
  code: string;
  /** Epoch en ms. */
  expiresAt: number;
  failedAttempts: number;
  blockedUntil: number | null;
  lastSentAt: number;
}

export interface MockTokenRecord {
  userId: number;
  expiresAt: number;
}

export interface MockDatabase {
  users: MockUserRecord[];
  tokens: Record<string, MockTokenRecord>;
  revokedTokens: string[];
  verifications: Record<string, MockVerificationRecord>;
}

function createSeed(): MockDatabase {
  return {
    users: MOCK_USERS.map((user) => ({ ...user })),
    tokens: {},
    revokedTokens: [],
    verifications: {},
  };
}

let memory: MockDatabase | null = null;

export function getMockDb(): MockDatabase {
  if (memory) return memory;
  const stored = readJson<MockDatabase>("local", STORAGE_KEYS.mockDatabase);
  memory = stored && Array.isArray(stored.users) ? { ...createSeed(), ...stored } : createSeed();
  return memory;
}

export function saveMockDb(): void {
  if (memory) writeJson("local", STORAGE_KEYS.mockDatabase, memory);
}

/** Restablece los datos de demostración iniciales. */
export function resetMockDb(): void {
  memory = createSeed();
  removeItem("local", STORAGE_KEYS.mockDatabase);
}
