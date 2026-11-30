import type { Page } from "@/types/catalog";
import type { OrderDetail, OrderSummary } from "@/types/order";

/**
 * Contrato de compras. Todas las operaciones exigen sesión. El servidor es la fuente de verdad
 * de precios, disponibilidad, propiedad e idempotencia.
 */
export interface OrderService {
  /**
   * `POST /orders/checkout` con la cabecera `Idempotency-Key`. Repetir la llamada con la MISMA
   * clave devuelve la misma orden (no compra dos veces). Errores: 409 juego ya comprado o no
   * disponible, 422 carrito vacío.
   */
  checkout(idempotencyKey: string): Promise<OrderDetail>;
  /** `GET /orders`: historial propio, de la más nueva a la más antigua. */
  listOrders(page: number, size: number, signal?: AbortSignal): Promise<Page<OrderSummary>>;
  /** `GET /orders/{order_code}`: la orden de otra persona responde 404. */
  getOrder(orderCode: string, signal?: AbortSignal): Promise<OrderDetail>;
}
