import { readItem, STORAGE_KEYS, writeItem } from "@/lib/storage";
import type { MockScenario, MockScenarioOption } from "@/types/mock";

export const MOCK_SCENARIOS: MockScenarioOption[] = [
  { value: "normal", label: "Normal", description: "Respuestas exitosas con los datos de demostración." },
  { value: "empty", label: "Listas vacías", description: "Búsquedas y listados sin resultados." },
  { value: "network_error", label: "Falla de red", description: "Simula que no hay conexión con el servidor." },
  { value: "server_error", label: "Error 500", description: "El servidor responde con un error interno." },
  { value: "session_expired", label: "Sesión expirada (401)", description: "Las operaciones autenticadas responden 401." },
  { value: "slow", label: "Respuesta lenta", description: "Retrasa las respuestas para observar la carga." },
];

const VALID = new Set<string>(MOCK_SCENARIOS.map((option) => option.value));

export const MOCK_SCENARIO_EVENT = "gv:mock-scenario-changed";

export function getMockScenario(): MockScenario {
  const stored = readItem("local", STORAGE_KEYS.mockScenario);
  return stored && VALID.has(stored) ? (stored as MockScenario) : "normal";
}

export function setMockScenario(scenario: MockScenario): void {
  writeItem("local", STORAGE_KEYS.mockScenario, scenario);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MOCK_SCENARIO_EVENT));
  }
}
