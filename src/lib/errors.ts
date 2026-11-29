import type { AppErrorKind, AppErrorShape, ApiErrorCode, FieldIssue } from "@/types/errors";

/**
 * Error único que los adaptadores (mock y api) entregan a la interfaz.
 * La interfaz decide qué mostrar según `status`/`code`, nunca según texto técnico.
 */
export class AppError extends Error implements AppErrorShape {
  readonly kind: AppErrorKind;
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: unknown;
  readonly requestId: string | null;
  readonly retryAfterSeconds: number | null;

  constructor(init: Partial<AppErrorShape> & Pick<AppErrorShape, "kind" | "message">) {
    super(init.message);
    this.name = "AppError";
    this.kind = init.kind;
    this.status = init.status ?? 0;
    this.code = init.code ?? defaultCodeFor(init.status ?? 0, init.kind);
    this.details = init.details ?? null;
    this.requestId = init.requestId ?? null;
    this.retryAfterSeconds = init.retryAfterSeconds ?? null;
  }

  static http(
    status: number,
    message: string,
    extra: Partial<Omit<AppErrorShape, "kind" | "status" | "message">> = {},
  ): AppError {
    return new AppError({ kind: "http", status, message, ...extra });
  }

  static network(message = "No se pudo conectar con el servidor."): AppError {
    return new AppError({ kind: "network", status: 0, code: "network_error", message });
  }

  static timeout(message = "El servidor tardó demasiado en responder."): AppError {
    return new AppError({ kind: "timeout", status: 0, code: "timeout", message });
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}

function defaultCodeFor(status: number, kind: AppErrorKind): ApiErrorCode {
  if (kind === "network") return "network_error";
  if (kind === "timeout") return "timeout";
  if (kind === "invalid_response") return "invalid_response";
  switch (status) {
    case 400:
      return "bad_request";
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 404:
      return "not_found";
    case 409:
      return "conflict";
    case 422:
      return "validation_error";
    case 429:
      return "rate_limited";
    default:
      return status >= 500 ? "internal_error" : "unknown_error";
  }
}

/** Convierte cualquier valor lanzado en un AppError, sin perder la causa para diagnóstico. */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;
  if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
    console.error("[GameVault] Error no controlado:", error);
  }
  return new AppError({
    kind: "invalid_response",
    status: 0,
    code: "unexpected_error",
    message: "Ocurrió un error inesperado.",
  });
}

/** Mensajes por defecto, pensados para la persona usuaria (sin detalles internos). */
const STATUS_MESSAGES: Record<number, string> = {
  400: "La solicitud no es válida. Revisa los datos e inténtalo de nuevo.",
  401: "Tu sesión no es válida o expiró. Inicia sesión nuevamente.",
  403: "No tienes permiso para realizar esta acción.",
  404: "No encontramos lo que buscas.",
  409: "La operación entra en conflicto con el estado actual. Actualiza e inténtalo de nuevo.",
  422: "Algunos datos no son válidos. Revisa los campos marcados.",
  429: "Hiciste demasiadas solicitudes. Espera un momento antes de reintentar.",
  500: "El servidor tuvo un problema. Inténtalo de nuevo en unos minutos.",
};

/**
 * Mensaje que se muestra a la persona usuaria.
 * Los mensajes del backend ya están escritos para usuarios finales (en español), así que se
 * prefieren cuando existen; en errores 5xx o técnicos se usa un texto genérico.
 */
export function getUserMessage(error: unknown): string {
  const appError = toAppError(error);
  if (appError.kind === "network") {
    return "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.";
  }
  if (appError.kind === "timeout") {
    return "El servidor tardó demasiado en responder. Inténtalo de nuevo.";
  }
  if (appError.kind === "invalid_response") {
    return "Ocurrió un error inesperado. Inténtalo de nuevo.";
  }
  if (appError.status >= 500) return STATUS_MESSAGES[500];
  if (appError.status === 429 && appError.retryAfterSeconds) {
    return `${STATUS_MESSAGES[429]} Podrás reintentar en ${formatWait(appError.retryAfterSeconds)}.`;
  }
  return appError.message || STATUS_MESSAGES[appError.status] || STATUS_MESSAGES[400];
}

/** "45 segundos", "2 minutos", "30 minutos". */
export function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds} segundo${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minuto${minutes === 1 ? "" : "s"}`;
}

/** ¿Vale la pena ofrecer "Reintentar"? (fallas transitorias). */
export function isRetryable(error: unknown): boolean {
  const appError = toAppError(error);
  return (
    appError.kind === "network" ||
    appError.kind === "timeout" ||
    appError.status >= 500 ||
    appError.status === 429
  );
}

function isFieldIssue(value: unknown): value is FieldIssue {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return Array.isArray(candidate.loc) && typeof candidate.msg === "string";
}

/**
 * Extrae los errores por campo de un 422 del backend (`details` = lista de
 * `{loc, msg}` de Pydantic). Devuelve un mapa campo → mensaje.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  const appError = toAppError(error);
  if (appError.status !== 422 || !Array.isArray(appError.details)) return {};
  const result: Record<string, string> = {};
  for (const issue of appError.details) {
    if (!isFieldIssue(issue)) continue;
    const field = [...issue.loc].reverse().find((part) => typeof part === "string" && part !== "body");
    if (typeof field === "string" && !result[field]) {
      result[field] = translateValidationMessage(issue.msg);
    }
  }
  return result;
}

/** Pydantic responde algunos mensajes en inglés; se traducen los más comunes. */
function translateValidationMessage(message: string): string {
  const cleaned = message.replace(/^Value error, /, "");
  const minMatch = cleaned.match(/at least (\d+) character/);
  if (minMatch) return `Debe tener al menos ${minMatch[1]} caracteres.`;
  const maxMatch = cleaned.match(/at most (\d+) character/);
  if (maxMatch) return `Debe tener como máximo ${maxMatch[1]} caracteres.`;
  if (/valid email/i.test(cleaned)) return "Ingresa un correo electrónico válido.";
  if (/field required/i.test(cleaned)) return "Este campo es obligatorio.";
  return cleaned;
}
