/**
 * Pedidos (Módulo 3). El checkout es simulado: sin pasarela de pago, el backend crea la orden
 * directamente en estado "paid". Los montos y precios quedan congelados al momento de la compra.
 */

export type OrderStatus = "paid";

export interface OrderItem {
  /** null si el juego fue eliminado del catálogo después de la compra. */
  gameId: number | null;
  titleSnapshot: string;
  slugSnapshot: string;
  /** Precio base al momento de comprar. */
  unitPrice: string;
  discountPercent: number;
  finalPrice: string;
}

export interface OrderSummary {
  /** Formato GV-YYYYMMDD-XXXXXXXX. */
  orderCode: string;
  status: OrderStatus;
  subtotal: string;
  discountTotal: string;
  total: string;
  /** Fechas UTC del servidor. */
  createdAt: string;
  paidAt: string;
}

export interface OrderDetail extends OrderSummary {
  receiptSentAt: string | null;
  items: OrderItem[];
}
