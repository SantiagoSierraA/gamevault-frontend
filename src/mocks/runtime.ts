import { AppError } from "@/lib/errors";
import { notifySessionExpired, tokenStore } from "@/lib/token-store";
import { getMockScenario } from "@/mocks/scenarios";

/**
 * Simula el viaje de red de una operación mock: latencia y escenarios controlados.
 * Toda operación de un adaptador mock comienza llamando a `simulateRequest`.
 */

const BASE_LATENCY_MS = 350;
const SLOW_LATENCY_MS = 3000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface SimulateOptions {
  /** La operación exige sesión: el escenario "session_expired" responde 401. */
  authenticated?: boolean;
}

export async function simulateRequest(options: SimulateOptions = {}): Promise<void> {
  const scenario = getMockScenario();
  const isTest = process.env.NODE_ENV === "test";
  if (!isTest) {
    await delay(scenario === "slow" ? SLOW_LATENCY_MS : BASE_LATENCY_MS + Math.random() * 250);
  }

  switch (scenario) {
    case "network_error":
      throw AppError.network();
    case "server_error":
      throw AppError.http(500, "Error interno del servidor (simulado).", {
        code: "internal_error",
        requestId: `mock-${Date.now().toString(16)}`,
      });
    case "session_expired":
      if (options.authenticated) {
        // Igual que el cliente HTTP: un 401 con sesión activa avisa que la sesión expiró.
        if (tokenStore.get()) notifySessionExpired();
        throw AppError.http(401, "Token invalido o expirado.", { code: "unauthorized" });
      }
      break;
    default:
      break;
  }
}

export function isEmptyScenario(): boolean {
  return getMockScenario() === "empty";
}
