import { AppError } from "@/lib/errors";
import type { MockOrderRecord } from "@/mocks/data/orders";
import { getMockDb, saveMockDb } from "@/mocks/db";
import { isForSale } from "@/mocks/games";
import { activeDiscount, effectivePrice, subtractAmounts, sumAmounts } from "@/mocks/pricing";
import { isEmptyScenario, simulateRequest } from "@/mocks/runtime";
import { requireMockUser } from "@/mocks/session";
import type { OrderService } from "@/services/orders/order.service";
import type { OrderDetail, OrderItem } from "@/types/order";

/**
 * Adaptador mock de compras, con las reglas de order_service del backend:
 * - Idempotencia por (usuario, Idempotency-Key): repetir la clave devuelve la misma orden.
 * - Carrito vacío → 422; juego ya comprado o fuera de venta → 409 (no se crea nada).
 * - Precios recalculados al comprar y congelados en la orden; el carrito se vacía al confirmar.
 * - La orden de otra persona responde 404 (un admin puede verla).
 * Es una simulación: no hay pago real ni persistencia fuera de este navegador.
 */

/** Fecha UTC sin zona, como la serializa el backend. */
function serverNow(): string {
  return new Date().toISOString().slice(0, 19);
}

function orderCode(now: string): string {
  const hex = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16))
    .join("")
    .toUpperCase();
  return `GV-${now.slice(0, 10).replaceAll("-", "")}-${hex}`;
}

function toDetail(record: MockOrderRecord): OrderDetail {
  const { userId: _userId, idempotencyKey: _key, ...detail } = record;
  void _userId;
  void _key;
  return { ...detail, items: detail.items.map((item) => ({ ...item })) };
}

function owns(userId: number, gameId: number): boolean {
  return getMockDb().orders.some(
    (order) => order.userId === userId && order.items.some((item) => item.gameId === gameId),
  );
}

export const mockOrderService: OrderService = {
  async checkout(idempotencyKey) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    const key = idempotencyKey.trim();
    if (!key) {
      throw AppError.http(422, "Datos de entrada invalidos.", {
        code: "validation_error",
        details: [{ loc: ["header", "Idempotency-Key"], msg: "Field required" }],
      });
    }

    const db = getMockDb();
    const existing = db.orders.find((order) => order.userId === user.id && order.idempotencyKey === key);
    if (existing) return toDetail(existing);

    const cart = db.userCarts[user.id] ?? [];
    if (cart.length === 0) {
      throw AppError.http(422, "El carrito esta vacio.", { code: "validation_error" });
    }

    const items: OrderItem[] = [];
    for (const gameId of cart) {
      const game = db.games.find((candidate) => candidate.id === gameId);
      if (!game || !isForSale(game)) {
        throw AppError.http(409, `El juego '${game?.title ?? gameId}' ya no esta disponible para compra.`, {
          code: "conflict",
        });
      }
      if (owns(user.id, game.id)) {
        throw AppError.http(409, `Ya posees '${game.title}' en tu biblioteca.`, { code: "conflict" });
      }
      const discount = activeDiscount(game.slug);
      items.push({
        gameId: game.id,
        titleSnapshot: game.title,
        slugSnapshot: game.slug,
        unitPrice: game.basePrice,
        discountPercent: discount,
        finalPrice: effectivePrice(game.basePrice, discount),
      });
    }

    const now = serverNow();
    const subtotal = sumAmounts(items.map((item) => item.unitPrice));
    const total = sumAmounts(items.map((item) => item.finalPrice));
    const record: MockOrderRecord = {
      userId: user.id,
      idempotencyKey: key,
      orderCode: orderCode(now),
      status: "paid",
      subtotal,
      discountTotal: subtractAmounts(subtotal, total),
      total,
      createdAt: now,
      paidAt: now,
      // En el backend la boleta se genera en segundo plano después de responder.
      receiptSentAt: null,
      items,
    };
    db.orders.push(record);
    db.userCarts[user.id] = [];
    saveMockDb();
    return toDetail(record);
  },

  async listOrders(page, size) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    if (isEmptyScenario()) return { items: [], page, size, total: 0, pages: 0 };
    const own = getMockDb()
      .orders.filter((order) => order.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const total = own.length;
    return {
      items: own.slice((page - 1) * size, page * size).map((order) => {
        const { items: _items, receiptSentAt: _receipt, ...summary } = toDetail(order);
        void _items;
        void _receipt;
        return summary;
      }),
      page,
      size,
      total,
      pages: total ? Math.ceil(total / size) : 0,
    };
  },

  async getOrder(code) {
    await simulateRequest({ authenticated: true });
    const user = requireMockUser();
    const order = getMockDb().orders.find((candidate) => candidate.orderCode === code);
    if (!order || (order.userId !== user.id && user.role !== "admin")) {
      throw AppError.http(404, "Orden no encontrada.", { code: "not_found" });
    }
    return toDetail(order);
  },
};
