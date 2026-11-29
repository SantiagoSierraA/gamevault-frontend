import { getConfig, type DataSource } from "@/lib/config";
import { mockAuthService } from "@/mocks/adapters/auth.mock";
import { apiAuthService } from "@/services/auth/auth.api";
import type { AuthService } from "@/services/auth/auth.service";

/**
 * Fábrica de servicios: el ÚNICO lugar que decide qué adaptador responde cada contrato.
 * Cambiar NEXT_PUBLIC_DATA_SOURCE basta para alternar entre mock y api; páginas, hooks y
 * componentes consumen siempre las mismas interfaces.
 */
export interface Services {
  dataSource: DataSource;
  auth: AuthService;
}

const ADAPTERS: Record<DataSource, Omit<Services, "dataSource">> = {
  mock: { auth: mockAuthService },
  api: { auth: apiAuthService },
};

let cached: Services | null = null;

export function getServices(): Services {
  if (cached) return cached;
  const { dataSource } = getConfig();
  cached = { dataSource, ...ADAPTERS[dataSource] };
  return cached;
}

/** Solo para pruebas: fuerza un conjunto de servicios. */
export function setServicesForTesting(services: Services | null): void {
  cached = services;
}

export type { AuthService };
