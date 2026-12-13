import { readItem, removeItem, STORAGE_KEYS, writeItem } from "@/lib/storage";

/**
 * Almacén del token de acceso.
 *
 * El backend autentica con `Authorization: Bearer <JWT>` (sin cookies), así que el token debe
 * vivir en el navegador. Se usa sessionStorage —no localStorage— para limitar su exposición:
 * sobrevive a una recarga (recuperación de la sesión) pero se descarta al cerrar la pestaña.
 * El JWT expira a los 60 minutos y el backend lo invalida en el logout.
 */
export const tokenStore = {
  get(): string | null {
    return readItem("session", STORAGE_KEYS.accessToken);
  },
  set(token: string): void {
    writeItem("session", STORAGE_KEYS.accessToken, token);
  },
  clear(): void {
    removeItem("session", STORAGE_KEYS.accessToken);
  },
};

/** Evento global emitido cuando el servidor rechaza el token (401) en una solicitud autenticada. */
export const SESSION_EXPIRED_EVENT = "gv:session-expired";

export function notifySessionExpired(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
}
