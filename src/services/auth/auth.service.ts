import type {
  AuthSession,
  LoginInput,
  MessageResult,
  RegisterInput,
  User,
  VerifyInput,
} from "@/types/auth";

/**
 * Contrato del dominio de identidad. Lo implementan el adaptador api (FastAPI) y el adaptador
 * mock (src/mocks). Todas las operaciones devuelven promesas y, ante un fallo, lanzan AppError.
 *
 * Errores relevantes (mismo significado en ambos modos):
 * - register: 422 datos inválidos · 429 límite de tasa. La respuesta es siempre la misma exista o
 *   no la cuenta (el backend no revela qué correos están registrados).
 * - verify: 401 código incorrecto, vencido o cuenta ya verificada (mensaje genérico) ·
 *   429 cuenta bloqueada tras 5 intentos fallidos (Retry-After = segundos restantes).
 * - resendVerification: siempre responde el mismo mensaje · 429 límite de tasa.
 * - login: 401 credenciales inválidas o cuenta sin verificar · 403 cuenta suspendida · 429.
 * - logout: idempotente.
 * - me: 401 token ausente/vencido/revocado · 403 cuenta suspendida.
 */
export interface AuthService {
  register(input: RegisterInput): Promise<MessageResult>;
  verify(input: VerifyInput): Promise<MessageResult>;
  resendVerification(email: string): Promise<MessageResult>;
  login(input: LoginInput): Promise<AuthSession>;
  /** Revoca el token actual en el servidor. */
  logout(): Promise<void>;
  /** Perfil de la persona dueña del token guardado. */
  me(): Promise<User>;
}
