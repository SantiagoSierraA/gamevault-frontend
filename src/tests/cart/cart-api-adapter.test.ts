import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cartTokenStore } from "@/lib/cart-token";
import { setFetchImplementation } from "@/lib/http";
import { tokenStore } from "@/lib/token-store";
import { apiCartService } from "@/services/cart/cart.api";

/** Contrato del adaptador api del carrito frente al backend FastAPI. */

function jsonResponse(status: number, body: unknown): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const cartBody = (cartToken: string | null) => ({
  items: [
    {
      game_id: 1,
      title: "Crimson Vanguard",
      slug: "crimson-vanguard",
      base_price: "29990.00",
      final_price: "23992.00",
      discount_percent: 20,
      has_active_offer: true,
    },
  ],
  subtotal: "29990.00",
  discount_total: "5998.00",
  total: "23992.00",
  cart_token: cartToken,
});

const headersOf = (call: number, fetchMock: ReturnType<typeof vi.fn>) =>
  (fetchMock.mock.calls[call][1] as RequestInit).headers as Record<string, string>;

describe("Adaptador api del carrito", () => {
  const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    setFetchImplementation(fetchMock);
    tokenStore.clear();
    cartTokenStore.clear();
  });
  afterEach(() => setFetchImplementation(null));

  it("un invitado agrega sin token, guarda el cart_token recibido y lo envía después", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(201, cartBody("guest-abc")));
    const cart = await apiCartService.addItem(1);

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/cart/items");
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ game_id: 1 });
    expect(headersOf(0, fetchMock)).not.toHaveProperty("X-Cart-Token");
    expect(headersOf(0, fetchMock)).not.toHaveProperty("Authorization");
    expect(cartTokenStore.get()).toBe("guest-abc");
    expect(cart).toMatchObject({ subtotal: "29990.00", discountTotal: "5998.00", total: "23992.00" });
    expect(cart.items[0]).toEqual({
      gameId: 1,
      title: "Crimson Vanguard",
      slug: "crimson-vanguard",
      basePrice: "29990.00",
      finalPrice: "23992.00",
      discountPercent: 20,
      hasActiveOffer: true,
    });

    fetchMock.mockResolvedValueOnce(jsonResponse(200, cartBody("guest-abc")));
    await apiCartService.getCart();
    expect(headersOf(1, fetchMock)["X-Cart-Token"]).toBe("guest-abc");
  });

  it("con sesión adjunta el Bearer y vaciar el carrito acepta un 204 sin cuerpo", async () => {
    tokenStore.set("jwt-1");
    fetchMock.mockResolvedValueOnce(jsonResponse(204, null));
    await apiCartService.clear();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/cart");
    expect(init?.method).toBe("DELETE");
    expect(headersOf(0, fetchMock).Authorization).toBe("Bearer jwt-1");
  });

  it("la fusión envía Bearer y X-Cart-Token, y luego descarta el token de invitado", async () => {
    tokenStore.set("jwt-1");
    cartTokenStore.set("guest-abc");
    fetchMock.mockResolvedValueOnce(jsonResponse(200, cartBody(null)));

    const merged = await apiCartService.merge();

    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/cart/merge");
    expect(headersOf(0, fetchMock)).toMatchObject({ Authorization: "Bearer jwt-1", "X-Cart-Token": "guest-abc" });
    expect(merged.items).toHaveLength(1);
    expect(cartTokenStore.get()).toBeNull();
  });

  it("propaga un 404 al agregar un juego que ya no está a la venta", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(404, { error: { code: "not_found", message: "Juego no encontrado.", details: null }, request_id: "r1" }),
    );
    await expect(apiCartService.addItem(99)).rejects.toMatchObject({ status: 404, requestId: "r1" });
    expect(cartTokenStore.get()).toBeNull();
  });
});
