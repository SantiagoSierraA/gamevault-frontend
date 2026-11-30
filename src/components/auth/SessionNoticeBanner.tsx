"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/hooks/use-session";
import { loginHref } from "@/lib/navigation";

/**
 * Avisa cuando la sesión terminó sin que la persona la cerrara (401: token vencido o revocado;
 * 403: cuenta suspendida). El enlace conserva la página actual para continuar tras iniciar sesión.
 */
export function SessionNoticeBanner() {
  const { notice, dismissNotice } = useSession();
  const pathname = usePathname();
  if (!notice || pathname.startsWith("/login")) return null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      {notice === "expired" ? (
        <Alert
          tone="warning"
          title="Tu sesión expiró"
          action={
            <div className="flex flex-wrap gap-2">
              <Link href={loginHref(pathname)} className="font-semibold text-brand-300 underline underline-offset-4 hover:text-brand-200">
                Iniciar sesión nuevamente
              </Link>
              <Button variant="ghost" size="sm" onClick={dismissNotice}>
                Descartar
              </Button>
            </div>
          }
        >
          Por seguridad cerramos tu sesión. Inicia sesión otra vez para continuar donde estabas.
        </Alert>
      ) : (
        <Alert
          tone="error"
          title="Tu cuenta está suspendida"
          action={
            <Button variant="ghost" size="sm" onClick={dismissNotice}>
              Descartar
            </Button>
          }
        >
          El servidor rechazó tu sesión porque la cuenta fue suspendida. Si crees que es un error,
          contacta al equipo de GameVault UCN.
        </Alert>
      )}
    </div>
  );
}
