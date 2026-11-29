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
import { toAppError, type AppError } from "@/lib/errors";
import { SESSION_EXPIRED_EVENT, tokenStore } from "@/lib/token-store";
import { getServices } from "@/services";
import type { LoginInput, User, UserRole } from "@/types/auth";

/**
 * Estado de sesión compartido por toda la aplicación.
 * - Recupera la sesión al recargar validando el token guardado con `me()`.
 * - Reacciona a un 401 en cualquier operación autenticada (evento de sesión expirada).
 * La autorización real la decide el backend; este estado solo adapta la interfaz.
 */

export type SessionStatus = "loading" | "authenticated" | "anonymous" | "error";

/** Motivo por el que la sesión terminó sin que la persona cerrara sesión. */
export type SessionNotice = "expired" | "suspended" | null;

export interface SessionContextValue {
  status: SessionStatus;
  user: User | null;
  /** Error al recuperar la sesión (p. ej. sin conexión). */
  error: AppError | null;
  notice: SessionNotice;
  login(input: LoginInput): Promise<User>;
  logout(): Promise<void>;
  /** Vuelve a validar el token guardado. */
  refresh(): Promise<void>;
  dismissNotice(): void;
  hasRole(...roles: UserRole[]): boolean;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [notice, setNotice] = useState<SessionNotice>(null);
  const loggingOut = useRef(false);

  const endSession = useCallback((reason: SessionNotice) => {
    tokenStore.clear();
    setUser(null);
    setError(null);
    setStatus("anonymous");
    setNotice(reason);
  }, []);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setStatus("anonymous");
      return;
    }
    setStatus("loading");
    setError(null);
    try {
      const me = await getServices().auth.me();
      setUser(me);
      setStatus("authenticated");
    } catch (caught) {
      const appError = toAppError(caught);
      if (appError.status === 401) endSession("expired");
      else if (appError.status === 403) endSession("suspended");
      else {
        // Falla transitoria (red, 500): se conserva el token para reintentar.
        setError(appError);
        setStatus("error");
      }
    }
  }, [endSession]);

  useEffect(() => {
    // Recuperación de la sesión al cargar la aplicación (o al recargar la página).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con sessionStorage, que solo existe en el navegador
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onExpired = () => {
      if (!loggingOut.current) endSession("expired");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  const login = useCallback(async (input: LoginInput) => {
    const session = await getServices().auth.login(input);
    tokenStore.set(session.accessToken);
    setUser(session.user);
    setError(null);
    setNotice(null);
    setStatus("authenticated");
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    loggingOut.current = true;
    try {
      // El backend revoca el token. Si falla (red, token ya vencido) la sesión local se cierra
      // igual: la persona pidió salir y el token expira por sí solo en 60 minutos.
      await getServices().auth.logout();
    } catch {
      // Ignorado a propósito (ver comentario anterior).
    } finally {
      loggingOut.current = false;
      endSession(null);
    }
  }, [endSession]);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      user,
      error,
      notice,
      login,
      logout,
      refresh,
      dismissNotice: () => setNotice(null),
      hasRole: (...roles) => user !== null && roles.includes(user.role),
    }),
    [status, user, error, notice, login, logout, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession debe usarse dentro de <SessionProvider>.");
  return context;
}
