"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useSession } from "@/hooks/use-session";
import { getUserMessage } from "@/lib/errors";
import type { UserRole } from "@/types/auth";

interface RoleGateProps {
  /** Roles permitidos. Si se omite, basta con tener sesión. */
  roles?: UserRole[];
  children: ReactNode;
}

/**
 * Protección VISUAL de rutas por sesión y rol: evita entrar por accidente a pantallas que no
 * corresponden. No sustituye la autorización del backend, que valida cada operación.
 */
export function RoleGate({ roles, children }: RoleGateProps) {
  const { status, user, error, refresh } = useSession();
  const pathname = usePathname();

  if (status === "loading") return <LoadingState label="Comprobando tu sesión…" />;
  if (status === "error") {
    return (
      <ErrorState
        title="No pudimos comprobar tu sesión"
        description={getUserMessage(error)}
        onRetry={() => void refresh()}
        requestId={error?.requestId}
      />
    );
  }
  if (!user) return <AccessDenied reason={401} returnTo={pathname} />;
  if (roles && !roles.includes(user.role)) return <AccessDenied reason={403} />;
  return <>{children}</>;
}
