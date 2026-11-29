import type {
  FieldErrors,
  LoginInput,
  RegisterFormValues,
  VerifyInput,
} from "@/types/auth";

/**
 * Validación en el cliente: mejora la interacción, pero NO reemplaza la validación del
 * servidor. Las reglas replican el contrato del backend (app/schemas/auth.py):
 * contraseña de 8 a 128 caracteres, con letras y números y como máximo 72 bytes;
 * nombre de 1 a 255 caracteres; código de 4 a 10 caracteres.
 */

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_MAX_BYTES = 72;
export const FULL_NAME_MAX_LENGTH = 255;
export const VERIFICATION_CODE_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Ingresa tu correo electrónico.";
  if (value.length > 254 || !EMAIL_PATTERN.test(value)) {
    return "Ingresa un correo electrónico válido, por ejemplo nombre@dominio.cl.";
  }
  return undefined;
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function validateNewPassword(password: string): string | undefined {
  if (!password) return "Ingresa una contraseña.";
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `La contraseña no puede superar ${PASSWORD_MAX_LENGTH} caracteres.`;
  }
  if (utf8Bytes(password) > PASSWORD_MAX_BYTES) {
    return "La contraseña es demasiado larga: los caracteres especiales o emojis ocupan más espacio.";
  }
  if (!/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)) {
    return "La contraseña debe combinar letras y números.";
  }
  return undefined;
}

export function validateFullName(fullName: string): string | undefined {
  const value = fullName.trim();
  if (!value) return "Ingresa tu nombre.";
  if (value.length > FULL_NAME_MAX_LENGTH) {
    return `El nombre no puede superar ${FULL_NAME_MAX_LENGTH} caracteres.`;
  }
  return undefined;
}

export function validateRegister(values: RegisterFormValues): FieldErrors<RegisterFormValues> {
  const errors: FieldErrors<RegisterFormValues> = {};
  const fullName = validateFullName(values.fullName);
  if (fullName) errors.fullName = fullName;
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  const password = validateNewPassword(values.password);
  if (password) errors.password = password;
  if (!values.confirmPassword) {
    errors.confirmPassword = "Repite la contraseña.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }
  return errors;
}

export function validateLogin(values: LoginInput): FieldErrors<LoginInput> {
  const errors: FieldErrors<LoginInput> = {};
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  if (!values.password) errors.password = "Ingresa tu contraseña.";
  return errors;
}

export function validateVerify(values: VerifyInput): FieldErrors<VerifyInput> {
  const errors: FieldErrors<VerifyInput> = {};
  const email = validateEmail(values.email);
  if (email) errors.email = email;
  const code = values.code.trim();
  if (!code) {
    errors.code = "Ingresa el código que recibiste por correo.";
  } else if (!new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`).test(code)) {
    errors.code = `El código tiene ${VERIFICATION_CODE_LENGTH} dígitos.`;
  }
  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}

/**
 * Valida una ruta interna de retorno (`?next=`) para evitar redirecciones abiertas:
 * solo se aceptan rutas relativas del propio sitio.
 */
export function safeNextPath(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
