import type { OrderDetail } from "@/types/order";

/**
 * Pedidos de demostración del modo mock. Como en el seed del backend, los precios quedan
 * congelados al comprar (aquí, sin descuento). Los juegos comprados forman la biblioteca
 * de cada cuenta, lo que permite demostrar el 409 "ya posees este juego".
 */
export interface MockOrderRecord extends OrderDetail {
  userId: number;
  idempotencyKey: string;
}

export const MOCK_ORDERS: MockOrderRecord[] = [
  {
    userId: 2,
    idempotencyKey: "seed-maria-1",
    orderCode: "GV-20261003-1A2B3C4D",
    status: "paid",
    subtotal: "64980.00",
    discountTotal: "0.00",
    total: "64980.00",
    createdAt: "2026-10-03T15:12:00",
    paidAt: "2026-10-03T15:12:00",
    receiptSentAt: "2026-10-03T15:12:04",
    items: [
      {
        gameId: 1,
        titleSnapshot: "Crimson Vanguard",
        slugSnapshot: "crimson-vanguard",
        unitPrice: "29990.00",
        discountPercent: 0,
        finalPrice: "29990.00",
      },
      {
        gameId: 3,
        titleSnapshot: "Glass Kingdom",
        slugSnapshot: "glass-kingdom",
        unitPrice: "34990.00",
        discountPercent: 0,
        finalPrice: "34990.00",
      },
    ],
  },
  {
    userId: 2,
    idempotencyKey: "seed-maria-2",
    orderCode: "GV-20261021-5E6F7A8B",
    status: "paid",
    subtotal: "24990.00",
    discountTotal: "0.00",
    total: "24990.00",
    createdAt: "2026-10-21T22:40:00",
    paidAt: "2026-10-21T22:40:00",
    receiptSentAt: "2026-10-21T22:40:03",
    items: [
      {
        gameId: 4,
        titleSnapshot: "Frostwood Tales",
        slugSnapshot: "frostwood-tales",
        unitPrice: "24990.00",
        discountPercent: 0,
        finalPrice: "24990.00",
      },
    ],
  },
  {
    userId: 1,
    idempotencyKey: "seed-admin-1",
    orderCode: "GV-20260915-9C0D1E2F",
    status: "paid",
    subtotal: "17990.00",
    discountTotal: "0.00",
    total: "17990.00",
    createdAt: "2026-09-15T13:05:00",
    paidAt: "2026-09-15T13:05:00",
    receiptSentAt: null,
    items: [
      {
        gameId: 12,
        titleSnapshot: "Copper Skies",
        slugSnapshot: "copper-skies",
        unitPrice: "17990.00",
        discountPercent: 0,
        finalPrice: "17990.00",
      },
    ],
  },
];
