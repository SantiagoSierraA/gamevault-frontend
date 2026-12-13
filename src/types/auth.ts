/**
 * Tipos de identidad y autenticación.
 * Los `*Dto` reflejan exactamente el contrato JSON del backend (app/schemas/auth.py y user.py);
 * los demás son modelos de la interfaz, independientes de cómo se persisten.
 */

export type UserRole = "user" | "admin";

/** Modelo de usuario que usa la interfaz. */
export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  isVerified: boolean;
  /** Fecha ISO en UTC. */
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  user: User;
}

/** Respuesta con un único mensaje legible (register, verify, resend, logout). */
export interface MessageResult {
  message: string;
}

// ---- Formularios ---------------------------------------------------------------

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterFormValues extends RegisterInput {
  confirmPassword: string;
}

export interface VerifyInput {
  email: string;
  code: string;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

// ---- Contrato del backend (DTO) --------------------------------------------------

export interface UserReadDto {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
}

export interface LoginResponseDto {
  access_token: string;
  token_type: string;
  user: UserReadDto;
}

export interface RegisterRequestDto {
  email: string;
  password: string;
  full_name: string;
}

export interface VerifyRequestDto {
  email: string;
  code: string;
}

export interface MessageResponseDto {
  message: string;
}
