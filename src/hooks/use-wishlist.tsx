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
import { toAppError, type AppError } from "@/lib/errors";
import { getServices } from "@/services";
import { DEMO_SCENARIO_EVENT } from "@/services/demo.service";
import type { WishlistItem } from "@/types/wishlist";

/** Cambios optimistas: si el servidor rechaza, se vuelve a lo que él indica. */

export type WishlistStatus = "idle" | "loading" | "ready" | "error";

export type WishlistOutcome = { ok: true; inWishlist: boolean } | { ok: false; error: AppError };

export interface WishlistContextValue {
  status: WishlistStatus;
  items: WishlistItem[];
  error: AppError | null;
  /** Juegos con una operación en curso. */
  pendingIds: ReadonlySet<number>;
  isInWishlist(gameId: number): boolean;
  toggle(gameId: number): Promise<WishlistOutcome>;
  refresh(): Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const EMPTY_IDS: ReadonlySet<number> = new Set();

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { status: sessionStatus, user } = useSession();
  const [status, setStatus] = useState<WishlistStatus>("idle");
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [error, setError] = useState<AppError | null>(null);
  // Incluye cambios optimistas aún sin respuesta.
  const [ids, setIds] = useState<ReadonlySet<number>>(new Set());
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set());
  // Cuenta dueña de lo cargado: con otra sesión no se muestra.
  const [loadedFor, setLoadedFor] = useState<number | null>(null);

  const userId = sessionStatus === "authenticated" ? (user?.id ?? null) : null;
  const current = userId !== null && loadedFor === userId;
  const visibleIds = current ? ids : EMPTY_IDS;
  const idsRef = useRef(visibleIds);
  useEffect(() => {
    idsRef.current = visibleIds;
  }, [visibleIds]);

  const applyList = useCallback((forUser: number, next: WishlistItem[]) => {
    setItems(next);
    setIds(new Set(next.map((item) => item.gameId)));
    setError(null);
    setStatus("ready");
    setLoadedFor(forUser);
  }, []);

  const applyError = useCallback((forUser: number, caught: unknown) => {
    setError(toAppError(caught));
    setStatus("error");
    setLoadedFor(forUser);
  }, []);

  const refresh = useCallback(async () => {
    if (userId === null) return;
    try {
      applyList(userId, await getServices().wishlist.getWishlist());
    } catch (caught) {
      applyError(userId, caught);
    }
  }, [userId, applyList, applyError]);

  // La respuesta de una cuenta anterior se descarta.
  useEffect(() => {
    if (userId === null) return;
    let cancelled = false;
    getServices()
      .wishlist.getWishlist()
      .then(
        (next) => {
          if (!cancelled) applyList(userId, next);
        },
        (caught: unknown) => {
          if (!cancelled) applyError(userId, caught);
        },
      );
    return () => {
      cancelled = true;
    };
  }, [userId, applyList, applyError]);

  useEffect(() => {
    const onScenario = () => void refresh();
    window.addEventListener(DEMO_SCENARIO_EVENT, onScenario);
    return () => window.removeEventListener(DEMO_SCENARIO_EVENT, onScenario);
  }, [refresh]);

  const mark = useCallback((gameId: number, inWishlist: boolean) => {
    setIds((current) => {
      const next = new Set(current);
      if (inWishlist) next.add(gameId);
      else next.delete(gameId);
      return next;
    });
  }, []);

  const toggle = useCallback(
    async (gameId: number): Promise<WishlistOutcome> => {
      const wasIn = idsRef.current.has(gameId);
      mark(gameId, !wasIn);
      setPendingIds((current) => new Set(current).add(gameId));
      try {
        if (wasIn) {
          await getServices().wishlist.remove(gameId);
          setItems((current) => current.filter((item) => item.gameId !== gameId));
        } else {
          const added = await getServices().wishlist.add(gameId);
          setItems((current) => [added, ...current.filter((item) => item.gameId !== gameId)]);
        }
        return { ok: true, inWishlist: !wasIn };
      } catch (caught) {
        const appError = toAppError(caught);
        // 409 al agregar o 404 al quitar: ya estaba como se pedía.
        const alreadyDone = (!wasIn && appError.status === 409) || (wasIn && appError.status === 404);
        if (alreadyDone) {
          await refresh();
          return { ok: true, inWishlist: !wasIn };
        }
        mark(gameId, wasIn);
        return { ok: false, error: appError };
      } finally {
        setPendingIds((current) => {
          const next = new Set(current);
          next.delete(gameId);
          return next;
        });
      }
    },
    [mark, refresh],
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      status: userId === null ? "idle" : current ? status : "loading",
      items: current ? items : [],
      error: current ? error : null,
      pendingIds,
      isInWishlist: (gameId) => visibleIds.has(gameId),
      toggle,
      refresh,
    }),
    [userId, current, status, items, error, pendingIds, visibleIds, toggle, refresh],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist debe usarse dentro de <WishlistProvider>.");
  return context;
}
