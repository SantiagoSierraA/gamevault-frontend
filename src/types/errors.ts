/** Tipos de la representación común de errores (compartida por los adaptadores mock y api). */

/** Origen técnico del error. */
export type AppErrorKind =
  /** El servidor (o el escenario mock) respondió con un código HTTP de error. */
  | "http"
  /** No se pudo contactar al servidor (sin conexión, CORS, servidor caído). */
  | "network"
  /** La solicitud superó el tiempo máximo de espera. */
  | "timeout"
  /** La respuesta no tenía el formato esperado. */
  | "invalid_response";

/** Códigos estables que usa el backend en `error.code` (y que replica el modo mock). */
export type ApiErrorCode =
  | "validation_error"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "internal_error"
  | (string & {});

/** Un problema de validación asociado a un campo concreto. */
export interface FieldIssue {
  /** Ruta del campo, p. ej. ["body", "password"]. */
  loc: (string | number)[];
  msg: string;
  type?: string;
}

export interface AppErrorShape {
  kind: AppErrorKind;
  /** Código HTTP (0 cuando no hubo respuesta). */
  status: number;
  code: ApiErrorCode;
  /** Mensaje legible en español. */
  message: string;
  /** Información adicional del servidor; en un 422, la lista de campos inválidos. */
  details: unknown;
  /** Identificador de la solicitud (cabecera X-Request-ID), útil para diagnóstico. */
  requestId: string | null;
  /** Segundos de espera indicados por la cabecera Retry-After (429). */
  retryAfterSeconds: number | null;
}
