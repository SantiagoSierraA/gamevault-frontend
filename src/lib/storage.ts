/**
 * Acceso seguro a Web Storage (no existe durante el render en el servidor y puede fallar en
 * modo privado o con cuotas llenas). Toda lectura/escritura del navegador pasa por aquí.
 */

type StorageKind = "local" | "session";

function getStorage(kind: StorageKind): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readItem(kind: StorageKind, key: string): string | null {
  try {
    return getStorage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeItem(kind: StorageKind, key: string, value: string): void {
  try {
    getStorage(kind)?.setItem(key, value);
  } catch {
    // Sin almacenamiento disponible: la app sigue funcionando sin persistencia.
  }
}

export function removeItem(kind: StorageKind, key: string): void {
  try {
    getStorage(kind)?.removeItem(key);
  } catch {
    // Ignorado a propósito (ver writeItem).
  }
}

export function readJson<T>(kind: StorageKind, key: string): T | null {
  const raw = readItem(kind, key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    removeItem(kind, key);
    return null;
  }
}

export function writeJson(kind: StorageKind, key: string, value: unknown): void {
  writeItem(kind, key, JSON.stringify(value));
}

/** Claves de almacenamiento usadas por la aplicación (un solo lugar para auditarlas). */
export const STORAGE_KEYS = {
  /** JWT de la sesión (sessionStorage: se descarta al cerrar la pestaña). */
  accessToken: "gv:access-token",
  /** Correo y momento de envío del último código de verificación (sessionStorage). */
  pendingVerification: "gv:pending-verification",
  /** Token del carrito de invitado, cabecera X-Cart-Token (localStorage). */
  cartToken: "gv:cart-token",
  /** Escenario controlado activo del modo mock (localStorage). */
  mockScenario: "gv:mock-scenario",
  /** Base de datos simulada del modo mock (localStorage). */
  mockDatabase: "gv:mock-db:v1",
} as const;
