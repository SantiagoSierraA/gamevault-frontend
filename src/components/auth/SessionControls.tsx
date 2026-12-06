"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink, Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LogOutIcon, UserIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { loginHref, ROLE_LABELS } from "@/lib/navigation";

interface SessionControlsProps {
  /** "inline" para la barra superior, "stacked" para el menú móvil. */
  layout?: "inline" | "stacked";
  onNavigate?: () => void;
}

/** Representa la sesión activa o ausente y permite iniciar o cerrar sesión. */
export function SessionControls({ layout = "inline", onNavigate }: SessionControlsProps) {
  const { status, user, logout } = useSession();
  const pathname = usePathname();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const stacked = layout === "stacked";

  if (status === "loading") {
    return (
      <div role="status" className="flex items-center gap-2" aria-label="Comprobando la sesión">
        <span className="h-9 w-28 animate-pulse rounded-xl bg-night-700 motion-reduce:animate-none" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={cn("flex gap-2", stacked && "flex-col")}>
        <ButtonLink href={loginHref(pathname)} variant="ghost" size="sm" onClick={onNavigate} fullWidth={stacked}>
          Iniciar sesión
        </ButtonLink>
        <ButtonLink href="/registro" variant="primary" size="sm" onClick={onNavigate} fullWidth={stacked}>
          Crear cuenta
        </ButtonLink>
      </div>
    );
  }

  const handleLogout = async () => {
    setBusy(true);
    await logout();
    setBusy(false);
    setConfirming(false);
    onNavigate?.();
  };

  return (
    <div className={cn("flex items-center gap-3", stacked && "flex-col items-stretch")}>
      <div className="flex items-center gap-2.5" aria-label="Sesión activa">
        <span className="grid size-9 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white" aria-hidden="true">
          {user.fullName.trim().charAt(0).toUpperCase() || <UserIcon className="size-4" />}
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="max-w-40 truncate text-sm font-semibold text-fog-50">{user.fullName}</span>
          <span className="text-xs text-fog-400">{ROLE_LABELS[user.role]}</span>
        </span>
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setConfirming(true)}
        icon={<LogOutIcon className="size-4" />}
        fullWidth={stacked}
        className="whitespace-nowrap"
      >
        Cerrar sesión
      </Button>
      <ConfirmDialog
        open={confirming}
        title="¿Cerrar sesión?"
        description="Tu sesión se cerrará en este navegador. Podrás volver a iniciarla cuando quieras."
        confirmLabel="Cerrar sesión"
        busy={busy}
        busyLabel="Cerrando…"
        onConfirm={handleLogout}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
