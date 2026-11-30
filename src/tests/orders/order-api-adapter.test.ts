import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setFetchImplementation } from "@/lib/http";
import { tokenStore } from "@/lib/token-store";
import { apiOrderService } from "@/services/orders/order.api";

/** Contrato del adaptador api de compras frente al backend FastAPI. */

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const orderBody = {
  order_code: "GV-20261129-ABCDEF12",
  status: "paid",
  subtotal: "27990.00",
  discount_total: "6997.50",
  total: "20992.50",
  created_at: "2026-11-29T18:00:00",
  paid_at: "2026-11-29T18:00:00",
  receipt_sent_at: null,
  items: [
    {
      game_id: 5,
      title_snapshot: "Iron Circuit",
      slug_snapshot: "iron-circuit",
      unit_price: "27990.00",
      discount_percent: 25,
      final_price: "20992.50",
    },
  ],
};

describe("Adaptador api de compras", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
    tokenStore.clear();
  });
  afterEach(() => setFetchImplementation(null));

  it("confirma con POST /orders/checkout enviando Bearer e Idempotency-Key", async () => {
    tokenStore.set("jwt-1");
    fetchMock.mockResolvedValueOnce(jsonResponse(201, orderBody));

    const order = await apiOrderService.checkout("clave-unica-1");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/orders/checkout");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toMatchObject({ Authorization: "Bearer jwt-1", "Idempotency-Key": "clave-unica-1" });
    expect(order).toEqual({
      orderCode: "GV-20261129-ABCDEF12",
      status: "paid",
      subtotal: "27990.00",
      discountTotal: "6997.50",
      total: "20992.50",
      createdAt: "2026-11-29T18:00:00",
      paidAt: "2026-11-29T18:00:00",
      receiptSentAt: null,
      items: [
        {
          gameId: 5,
          titleSnapshot: "Iron Circuit",
          slugSnapshot: "iron-circuit",
          unitPrice: "27990.00",
          discountPercent: 25,
          finalPrice: "20992.50",
        },
      ],
    });
  });

  it("sin sesión no llama al servidor y rechaza con 401", async () => {
    await expect(apiOrderService.checkout("k")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("propaga un 409 de juego ya comprado con su mensaje", async () => {
    tokenStore.set("jwt-1");
    fetchMock.mockResolvedValueOnce(
      jsonResponse(409, {
        error: { code: "conflict", message: "Ya posees 'Iron Circuit' en tu biblioteca.", details: null },
        request_id: "r7",
      }),
    );
    await expect(apiOrderService.checkout("k2")).rejects.toMatchObject({
      status: 409,
      message: "Ya posees 'Iron Circuit' en tu biblioteca.",
      requestId: "r7",
    });
  });

  it("pide el historial paginado y el detalle por código", async () => {
    tokenStore.set("jwt-1");
    const { receipt_sent_at: _receipt, items: _items, ...summary } = orderBody;
    void _receipt;
    void _items;
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { items: [summary], page: 2, size: 5, total: 6, pages: 2 }));
    const page = await apiOrderService.listOrders(2, 5);
    const listUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(listUrl.pathname).toBe("/orders");
    expect(listUrl.search).toBe("?page=2&size=5");
    expect(page).toMatchObject({ page: 2, total: 6, items: [{ orderCode: "GV-20261129-ABCDEF12", total: "20992.50" }] });

    fetchMock.mockResolvedValueOnce(jsonResponse(200, orderBody));
    await apiOrderService.getOrder("GV-20261129-ABCDEF12");
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:8000/orders/GV-20261129-ABCDEF12");
  });
});
