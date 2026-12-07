import type { UserRole } from "@/types/auth";

/**
 * Cuentas de demostración del modo mock.
 * Las contraseñas están en texto plano A PROPÓSITO: son credenciales públicas de demostración,
 * documentadas, y solo existen en el modo simulado (no son credenciales reales de ningún servicio).
 */
export interface MockUserRecord {
  id: number;
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  isVerified: boolean;
  isSuspended: boolean;
  suspendedAt?: string | null;
  suspensionReason?: string | null;
  createdAt: string;
}

/** Código de verificación que "llega por correo" en el modo mock. */
export const MOCK_VERIFICATION_CODE = "246810";

export const MOCK_USERS: MockUserRecord[] = [
  {
    id: 1,
    email: "admin@gamevault.ucn.cl",
    password: "ChangeMe123!",
    fullName: "Administrador GameVault",
    role: "admin",
    isVerified: true,
    isSuspended: false,
    createdAt: "2026-08-01T12:00:00",
  },
  {
    id: 2,
    email: "maria.torres@example.com",
    password: "Password123!",
    fullName: "María Torres",
    role: "user",
    isVerified: true,
    isSuspended: false,
    createdAt: "2026-08-15T14:30:00",
  },
  {
    id: 3,
    email: "suspendido@example.com",
    password: "Password123!",
    fullName: "Cuenta Suspendida",
    role: "user",
    isVerified: true,
    isSuspended: true,
    suspendedAt: "2026-11-05T10:00:00",
    suspensionReason: "Incumplimiento de las normas de la comunidad.",
    createdAt: "2026-09-02T09:10:00",
  },
  {
    id: 4,
    email: "pendiente@example.com",
    password: "Password123!",
    fullName: "Cuenta Pendiente",
    role: "user",
    isVerified: false,
    isSuspended: false,
    createdAt: "2026-11-20T18:45:00",
  },
];
