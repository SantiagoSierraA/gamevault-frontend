"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "@/hooks/use-session";
import { cartTokenStore } from "@/lib/cart-token";
import { toAppError, type AppError } from "@/lib/errors";
import { getServices } from "@/services";
import { DEMO_SCENARIO_EVENT } from "@/services/demo.service";
import { EMPTY_CART, type Cart } from "@/types/cart";

/**
 * Estado del carrito compartido por la tienda (cabecera, tarjetas, detalle y /carrito).
 * Siempre refleja la última respuesta del servidor: cada operación devuelve el carrito completo
 * con precios recalculados, y la interfaz no suma ni descuenta nada por su cuenta.
 */

export type CartStatus = "loading" | "ready" | "error";

/** Resultado de fusionar el carrito de invitado con el de la cuenta (POST /cart/merge). */
export type MergeResult =
  | { status: "merged"; guestCount: number | null; totalCount: number }
  | { status: "failed"; error: AppError };

export interface CartContextValue {
  status: CartStatus;
  cart: Cart;
  /** Error al cargar el carrito (las operaciones rechazan su propio error). */
  error: AppError | null;
  count: number;
  /** Juegos con una operación en curso (para deshabilitar sus botones). */
  pendingIds: ReadonlySet<number>;
  isInCart(gameId: number): boolean;
  addItem(gameId: number): Promise<Cart>;
  removeItem(gameId: number): Promise<Cart>;
  clear(): Promise<void>;
  refresh(): Promise<void>;
  /** Reemplaza el carrito con uno entregado por el servidor. */
  replaceCart(cart: Cart): void;
  /** Último resultado de la fusión al iniciar sesión (null si no hubo carrito de invitado). */
  mergeResult: MergeResult | null;
  retryMerge(): Promise<void>;
  dismissMergeResult(): void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { status: sessionStatus, user } = useSession();
  const [status, setStatus] = useState<CartStatus>("loading");
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [error, setError] = useState<AppError | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set());
  const [mergeResult, setMergeResult] = useState<MergeResult | null>(null);
  const cartRef = useRef(cart);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);
  // Solo se aplica una respuesta si es más nueva que la última aplicada (evita respuestas fuera de orden).
  const lastRequest = useRef(0);
  const lastApplied = useRef(0);

  const apply = useCallback((requestId: number, next: Cart) => {
    if (requestId < lastApplied.current) return;
    lastApplied.current = requestId;
    setCart(next);
    setStatus("ready");
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    const requestId = ++lastRequest.current;
    setStatus((current) => (current === "ready" ? current : "loading"));
    try {
      apply(requestId, await getServices().cart.getCart());
    } catch (caught) {
      if (requestId < lastApplied.current) return;
      setError(toAppError(caught));
      setStatus("error");
    }
  }, [apply]);

  const withPending = useCallback(
    async <T,>(gameId: number, operation: () => Promise<T>): Promise<T> => {
      setPendingIds((current) => new Set(current).add(gameId));
      try {
        return await operation();
      } finally {
        setPendingIds((current) => {
          const next = new Set(current);
          next.delete(gameId);
          return next;
        });
      }
    },
    [],
  );

  const addItem = useCallback(
    (gameId: number) =>
      withPending(gameId, async () => {
        const requestId = ++lastRequest.current;
        const next = await getServices().cart.addItem(gameId);
        apply(requestId, next);
        return next;
      }),
    [apply, withPending],
  );

  const removeItem = useCallback(
    (gameId: number) =>
      withPending(gameId, async () => {
        const requestId = ++lastRequest.current;
        const next = await getServices().cart.removeItem(gameId);
        apply(requestId, next);
        return next;
      }),
    [apply, withPending],
  );

  const clear = useCallback(async () => {
    const requestId = ++lastRequest.current;
    await getServices().cart.clear();
    apply(requestId, EMPTY_CART);
  }, [apply]);

  const replaceCart = useCallback((next: Cart) => apply(++lastRequest.current, next), [apply]);

  /**
   * Fusión según el contrato del backend: el servidor pasa los juegos del invitado a la cuenta
   * sin duplicarlos. La interfaz no decide nada: muestra el carrito resultante.
   */
  const merge = useCallback(
    async (guestCount: number | null) => {
      const requestId = ++lastRequest.current;
      setStatus((current) => (current === "ready" ? current : "loading"));
      try {
        const merged = await getServices().cart.merge();
        apply(requestId, merged);
        setMergeResult({ status: "merged", guestCount, totalCount: merged.items.length });
      } catch (caught) {
        // El token de invitado se conserva para reintentar; mientras, se muestra el carrito de la cuenta.
        setMergeResult({ status: "failed", error: toAppError(caught) });
        await refresh();
      }
    },
    [apply, refresh],
  );

  const retryMerge = useCallback(() => merge(null), [merge]);

  // Quién es dueño del carrito: invitado o la cuenta. Al cambiar, se vuelve a consultar.
  const owner = sessionStatus === "loading" ? null : (user?.id ?? "invitado");
  const previousOwner = useRef<typeof owner>(null);

  useEffect(() => {
    if (owner === null) return;
    const from = previousOwner.current;
    previousOwner.current = owner;
    if (owner !== "invitado" && cartTokenStore.get()) {
      // Inició sesión (o recuperó la sesión) con un carrito de invitado pendiente: se fusiona.
      const guestCount = from === "invitado" ? cartRef.current.items.length : null;
      void merge(guestCount);
      return;
    }
    if (owner === "invitado") setMergeResult(null);
    void refresh();
  }, [owner, refresh, merge]);

  useEffect(() => {
    const onScenario = () => void refresh();
    window.addEventListener(DEMO_SCENARIO_EVENT, onScenario);
    return () => window.removeEventListener(DEMO_SCENARIO_EVENT, onScenario);
  }, [refresh]);

  const value = useMemo<CartContextValue>(
    () => ({
      status,
      cart,
      error,
      count: cart.items.length,
      pendingIds,
      isInCart: (gameId) => cart.items.some((item) => item.gameId === gameId),
      addItem,
      removeItem,
      clear,
      refresh,
      replaceCart,
      mergeResult,
      retryMerge,
      dismissMergeResult: () => setMergeResult(null),
    }),
    [status, cart, error, pendingIds, addItem, removeItem, clear, refresh, replaceCart, mergeResult, retryMerge],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de <CartProvider>.");
  return context;
}
