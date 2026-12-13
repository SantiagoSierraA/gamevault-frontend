import { httpRequest } from "@/lib/http";
import type { OrderService } from "@/services/orders/order.service";
import type { Page } from "@/types/catalog";
import type { OrderDetail, OrderStatus, OrderSummary } from "@/types/order";

/** Adaptador api de compras (FastAPI `/orders`). */

interface OrderItemDto {
  game_id: number | null;
  title_snapshot: string;
  slug_snapshot: string;
  unit_price: string | number;
  discount_percent: number;
  final_price: string | number;
}

interface OrderSummaryDto {
  order_code: string;
  status: OrderStatus;
  subtotal: string | number;
  discount_total: string | number;
  total: string | number;
  created_at: string;
  paid_at: string;
}

interface OrderDetailDto extends OrderSummaryDto {
  receipt_sent_at: string | null;
  items: OrderItemDto[];
}

interface PageDto<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

function mapSummary(dto: OrderSummaryDto): OrderSummary {
  return {
    orderCode: dto.order_code,
    status: dto.status,
    subtotal: String(dto.subtotal),
    discountTotal: String(dto.discount_total),
    total: String(dto.total),
    createdAt: dto.created_at,
    paidAt: dto.paid_at,
  };
}

export function mapOrderDetail(dto: OrderDetailDto): OrderDetail {
  return {
    ...mapSummary(dto),
    receiptSentAt: dto.receipt_sent_at,
    items: dto.items.map((item) => ({
      gameId: item.game_id,
      titleSnapshot: item.title_snapshot,
      slugSnapshot: item.slug_snapshot,
      unitPrice: String(item.unit_price),
      discountPercent: item.discount_percent,
      finalPrice: String(item.final_price),
    })),
  };
}

export const apiOrderService: OrderService = {
  async checkout(idempotencyKey) {
    const { data } = await httpRequest<OrderDetailDto>("/orders/checkout", {
      method: "POST",
      auth: "required",
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return mapOrderDetail(data);
  },

  async listOrders(page, size, signal) {
    const { data } = await httpRequest<PageDto<OrderSummaryDto>>("/orders", {
      auth: "required",
      query: { page, size },
      signal,
    });
    return { ...data, items: data.items.map(mapSummary) } satisfies Page<OrderSummary>;
  },

  async getOrder(orderCode, signal) {
    const { data } = await httpRequest<OrderDetailDto>(`/orders/${encodeURIComponent(orderCode)}`, {
      auth: "required",
      signal,
    });
    return mapOrderDetail(data);
  },
};
