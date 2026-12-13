import { getConfig } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { notifySessionExpired, tokenStore } from "@/lib/token-store";

/**
 * Cliente HTTP único de la aplicación (Fetch API).
 * Centraliza: URL base, autenticación Bearer, serialización JSON, tiempo de espera y
 * normalización de errores al sobre del backend `{ error: { code, message, details }, request_id }`.
 * Solo lo usan los adaptadores api de src/services; nunca componentes ni páginas.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface HttpRequestOptions {
  method?: HttpMethod;
  query?: QueryParams;
  /** Se serializa como JSON. */
  body?: unknown;
  /** Cuerpo multipart; el navegador pone el Content-Type con su boundary. */
  formData?: FormData;
  headers?: Record<string, string>;
  /**
   * "required": adjunta el token y trata un 401 como sesión expirada.
   * "optional": adjunta el token solo si existe.
   * "none": nunca adjunta el token.
   */
  auth?: "required" | "optional" | "none";
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface HttpResponse<T> {
  data: T;
  status: number;
  headers: Headers;
}

/** Inyectable en pruebas para no depender de la red. */
type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;
let fetchImpl: FetchLike | null = null;

export function setFetchImplementation(impl: FetchLike | null): void {
  fetchImpl = impl;
}

export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = new URL(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      const values = Array.isArray(value) ? value : [value];
      for (const item of values) {
        if (item === undefined || item === null || item === "") continue;
        url.searchParams.append(key, String(item));
      }
    }
  }
  return url.toString();
}

function parseRetryAfter(headers: Headers): number | null {
  const raw = headers.get("Retry-After");
  if (!raw) return null;
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds) : null;
}

interface ErrorEnvelope {
  error?: { code?: unknown; message?: unknown; details?: unknown };
  request_id?: unknown;
}

async function toHttpError(response: Response): Promise<AppError> {
  let envelope: ErrorEnvelope | null = null;
  try {
    envelope = (await response.json()) as ErrorEnvelope;
  } catch {
    envelope = null;
  }
  const body = envelope?.error;
  return AppError.http(
    response.status,
    typeof body?.message === "string" ? body.message : "",
    {
      code: typeof body?.code === "string" ? body.code : undefined,
      details: body?.details ?? null,
      requestId:
        (typeof envelope?.request_id === "string" ? envelope.request_id : null) ??
        response.headers.get("X-Request-ID"),
      retryAfterSeconds: parseRetryAfter(response.headers),
    },
  );
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<HttpResponse<T>> {
  const config = getConfig();
  const { method = "GET", query, body, formData, auth = "none", signal, timeoutMs } = options;

  const headers: Record<string, string> = { Accept: "application/json", ...options.headers };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = auth === "none" ? null : tokenStore.get();
  if (auth === "required" && !token) {
    throw AppError.http(401, "Debes iniciar sesión para continuar.", { code: "unauthorized" });
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs ?? config.requestTimeoutMs);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  let response: Response;
  try {
    const doFetch: FetchLike = fetchImpl ?? ((input, init) => fetch(input, init));
    response = await doFetch(buildUrl(config.apiBaseUrl, path, query), {
      method,
      headers,
      body: formData ?? (body === undefined ? undefined : JSON.stringify(body)),
      signal: controller.signal,
    });
  } catch (error) {
    if (timedOut) throw AppError.timeout();
    if (signal?.aborted) throw error;
    throw AppError.network();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  if (!response.ok) {
    const error = await toHttpError(response);
    // Un 401 con token adjunto significa sesión vencida o revocada.
    if (error.status === 401 && token) notifySessionExpired();
    throw error;
  }

  if (response.status === 204) {
    return { data: undefined as T, status: response.status, headers: response.headers };
  }

  try {
    const data = (await response.json()) as T;
    return { data, status: response.status, headers: response.headers };
  } catch {
    throw new AppError({
      kind: "invalid_response",
      status: response.status,
      message: "La respuesta del servidor no tiene el formato esperado.",
    });
  }
}
