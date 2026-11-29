import { getConfig } from "@/lib/config";
import { MOCK_USERS, MOCK_VERIFICATION_CODE } from "@/mocks/data/users";
import { resetMockDb } from "@/mocks/db";
import { getMockScenario, MOCK_SCENARIO_EVENT, MOCK_SCENARIOS, setMockScenario } from "@/mocks/scenarios";
import type { DemoHints, MockScenario, MockScenarioOption } from "@/types/mock";

/** Evento que se emite al cambiar de escenario mock (las vistas recargan sus datos). */
export const DEMO_SCENARIO_EVENT = MOCK_SCENARIO_EVENT;

/**
 * Herramientas de demostración del modo mock (escenarios, restablecer datos, pistas).
 * Las pantallas las consumen a través de este servicio, nunca importando src/mocks.
 * En modo api no hacen nada: ahí manda el backend real.
 */
export const demoService = {
  isMock(): boolean {
    return getConfig().dataSource === "mock";
  },

  scenarios(): MockScenarioOption[] {
    return this.isMock() ? MOCK_SCENARIOS : [];
  },

  getScenario(): MockScenario {
    return this.isMock() ? getMockScenario() : "normal";
  },

  setScenario(scenario: MockScenario): void {
    if (this.isMock()) setMockScenario(scenario);
  },

  resetData(): void {
    if (this.isMock()) resetMockDb();
  },

  hints(): DemoHints | null {
    if (!this.isMock()) return null;
    return {
      verificationCode: MOCK_VERIFICATION_CODE,
      accounts: MOCK_USERS.map((user) => ({
        label: user.isSuspended
          ? "Suspendida"
          : !user.isVerified
            ? "Sin verificar"
            : user.role === "admin"
              ? "Administrador"
              : "Usuario activo",
        email: user.email,
        password: user.password,
      })),
    };
  },
};
