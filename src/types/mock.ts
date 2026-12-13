/**
 * Escenarios controlados del modo mock. Permiten demostrar los estados de error sin backend.
 * Solo tienen efecto con NEXT_PUBLIC_DATA_SOURCE=mock.
 */
export type MockScenario =
  /** Respuestas normales a partir de los datos de src/mocks. */
  | "normal"
  /** Las listas y búsquedas responden vacías. */
  | "empty"
  /** Toda solicitud falla como si no hubiera conexión. */
  | "network_error"
  /** Toda solicitud responde 500. */
  | "server_error"
  /** Las operaciones autenticadas responden 401 (sesión expirada). */
  | "session_expired"
  /** Respuestas lentas (≈ 3 s) para observar los estados de carga. */
  | "slow";

export interface MockScenarioOption {
  value: MockScenario;
  label: string;
  description: string;
}

/** Pistas para demostrar el modo mock (p. ej. el código de verificación simulado). */
export interface DemoHints {
  verificationCode: string;
  accounts: { label: string; email: string; password: string }[];
}
