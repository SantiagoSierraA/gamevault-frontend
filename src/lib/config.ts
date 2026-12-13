/**
 * Configuración pública de la aplicación.
 *
 * Las variables NEXT_PUBLIC_* se incrustan en el bundle del navegador al compilar,
 * por eso deben leerse con `process.env.NOMBRE` literal (Next.js no reemplaza accesos dinámicos).
 * Solo contienen configuración pública: nunca secretos.
 */

export const DATA_SOURCES = ["mock", "api"] as const;
export type DataSource = (typeof DATA_SOURCES)[number];

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export function parseDataSource(value: string | undefined): DataSource {
  const normalized = (value ?? "").trim().toLowerCase();
  if ((DATA_SOURCES as readonly string[]).includes(normalized)) {
    return normalized as DataSource;
  }
  throw new ConfigError(
    `NEXT_PUBLIC_DATA_SOURCE debe ser "mock" o "api" (valor recibido: "${value ?? ""}").`,
  );
}

export function parseApiBaseUrl(value: string | undefined): string {
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) {
    throw new ConfigError("NEXT_PUBLIC_API_BASE_URL no está definida.");
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }
  } catch {
    throw new ConfigError(`NEXT_PUBLIC_API_BASE_URL no es una URL válida: "${trimmed}".`);
  }
  return trimmed;
}

export interface AppConfig {
  dataSource: DataSource;
  apiBaseUrl: string;
  /** Tiempo máximo de espera de una solicitud HTTP, en milisegundos. */
  requestTimeoutMs: number;
}

let cached: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (cached) return cached;
  cached = {
    dataSource: parseDataSource(process.env.NEXT_PUBLIC_DATA_SOURCE),
    apiBaseUrl: parseApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL),
    requestTimeoutMs: 15_000,
  };
  return cached;
}
