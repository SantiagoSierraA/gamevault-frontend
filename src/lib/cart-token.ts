import { readItem, removeItem, STORAGE_KEYS, writeItem } from "@/lib/storage";

/**
 * Token opaco del carrito de invitado (`X-Cart-Token`). Lo entrega el backend la primera vez
 * que un invitado agrega un juego. Vive en localStorage para que el carrito se mantenga entre
 * pestañas y recargas; no identifica a la persona ni da acceso a su cuenta.
 */
export const cartTokenStore = {
  get(): string | null {
    return readItem("local", STORAGE_KEYS.cartToken);
  },
  set(token: string): void {
    writeItem("local", STORAGE_KEYS.cartToken, token);
  },
  clear(): void {
    removeItem("local", STORAGE_KEYS.cartToken);
  },
};
