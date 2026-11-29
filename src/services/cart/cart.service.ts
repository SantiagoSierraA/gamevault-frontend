import type { Cart } from "@/types/cart";

/**
 * Contrato del carrito. Funciona como invitado (token `X-Cart-Token`, guardado por el adaptador)
 * o con sesión (el carrito sale del JWT). El servidor recalcula precios y totales en cada respuesta.
 */
export interface CartService {
  /** `GET /cart`. Nunca crea un carrito: sin carrito responde uno vacío. */
  getCart(signal?: AbortSignal): Promise<Cart>;
  /** `POST /cart/items`. No duplica un juego ya agregado. 404 si no está a la venta. */
  addItem(gameId: number): Promise<Cart>;
  /** `DELETE /cart/items/{game_id}`. */
  removeItem(gameId: number): Promise<Cart>;
  /** `DELETE /cart` (204). */
  clear(): Promise<void>;
  /**
   * `POST /cart/merge` (exige sesión). Pasa el carrito de invitado al de la cuenta sin duplicar
   * juegos y descarta el token de invitado. Sin carrito de invitado no es un error.
   */
  merge(): Promise<Cart>;
}
