"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toAppError, type AppError } from "@/lib/errors";
import { DEMO_SCENARIO_EVENT } from "@/services/demo.service";

/**
 * Carga de datos desde un servicio con estados explícitos (cargando, resultado, error) y
 * reintento. Cada cambio de `key` lanza una nueva solicitud y cancela la anterior, así una
 * respuesta lenta y obsoleta nunca pisa a la más reciente. `key = null` no consulta nada.
 */

export type ResourceStatus = "idle" | "loading" | "success" | "error";

interface Settled<T> {
  requestKey: string;
  data: T | null;
  error: AppError | null;
}

export interface ResourceState<T> {
  status: ResourceStatus;
  data: T | null;
  error: AppError | null;
  /** Último resultado exitoso, útil para no vaciar la pantalla mientras llega el siguiente. */
  previousData: T | null;
  reload: () => void;
}

export function useResource<T>(key: string | null, loader: (signal: AbortSignal) => Promise<T>): ResourceState<T> {
  const loaderRef = useRef(loader);
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [lastSuccess, setLastSuccess] = useState<T | null>(null);

  useEffect(() => {
    loaderRef.current = loader;
  });

  const requestKey = key === null ? null : `${key}#${attempt}`;

  useEffect(() => {
    if (requestKey === null) return;
    const controller = new AbortController();
    loaderRef.current(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setSettled({ requestKey, data, error: null });
        setLastSuccess(data);
      },
      (caught: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({ requestKey, data: null, error: toAppError(caught) });
      },
    );
    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  // En modo mock, cambiar de escenario vuelve a consultar para reflejarlo de inmediato.
  useEffect(() => {
    window.addEventListener(DEMO_SCENARIO_EVENT, reload);
    return () => window.removeEventListener(DEMO_SCENARIO_EVENT, reload);
  }, [reload]);

  const current = settled !== null && settled.requestKey === requestKey ? settled : null;
  const status: ResourceStatus =
    requestKey === null ? "idle" : current === null ? "loading" : current.error ? "error" : "success";

  return {
    status,
    data: current?.data ?? null,
    error: current?.error ?? null,
    previousData: lastSuccess,
    reload,
  };
}
