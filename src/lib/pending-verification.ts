import { readItem, removeItem, STORAGE_KEYS, writeJson } from "@/lib/storage";

/**
 * Recuerda (solo en esta pestaña) a qué correo se envió el último código de verificación y
 * cuándo, para mostrar la expiración y la espera entre reenvíos. No guarda el código.
 * Valores del contrato del backend: el código vence a los 15 minutos y hay que esperar
 * 60 segundos entre reenvíos.
 */

export const VERIFICATION_TTL_SECONDS = 15 * 60;
export const RESEND_COOLDOWN_SECONDS = 60;
export const PENDING_VERIFICATION_EVENT = "gv:pending-verification-changed";

export interface PendingVerification {
  email: string;
  /** Epoch en ms del último envío. */
  sentAt: number;
}

function notify(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PENDING_VERIFICATION_EVENT));
}

/** Valor crudo (string) para suscripciones estables con useSyncExternalStore. */
export function readPendingVerificationRaw(): string | null {
  return readItem("session", STORAGE_KEYS.pendingVerification);
}

export function parsePendingVerification(raw: string | null): PendingVerification | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PendingVerification>;
    if (typeof value.email === "string" && typeof value.sentAt === "number") {
      return { email: value.email, sentAt: value.sentAt };
    }
  } catch {
    // Valor corrupto: se ignora.
  }
  return null;
}

export function savePendingVerification(email: string): PendingVerification {
  const value = { email, sentAt: Date.now() };
  writeJson("session", STORAGE_KEYS.pendingVerification, value);
  notify();
  return value;
}

export function clearPendingVerification(): void {
  removeItem("session", STORAGE_KEYS.pendingVerification);
  notify();
}
