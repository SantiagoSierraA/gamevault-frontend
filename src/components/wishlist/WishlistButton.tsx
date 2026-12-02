"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, type ButtonSize } from "@/components/ui/Button";
import { HeartIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/cn";
import { getUserMessage } from "@/lib/errors";
import { loginHref } from "@/lib/navigation";

interface WishlistButtonProps {
  gameId: number;
  title: string;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Solo ícono (tarjetas); el nombre accesible no cambia. */
  compact?: boolean;
  className?: string;
}

/** Sin sesión lleva al login en vez de quedar deshabilitado. */
export function WishlistButton({ gameId, title, size = "md", fullWidth, compact, className }: WishlistButtonProps) {
  const { status: sessionStatus } = useSession();
  const { isInWishlist, pendingIds, toggle, status } = useWishlist();
  const pathname = usePathname();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const inWishlist = isInWishlist(gameId);
  const pending = pendingIds.has(gameId);

  if (sessionStatus !== "authenticated") {
    return (
      <ButtonLink
        href={loginHref(pathname)}
        variant="secondary"
        size={size}
        fullWidth={fullWidth}
        className={className}
        aria-label={`Inicia sesión para guardar ${title} en deseados`}
        title="Inicia sesión para usar tu lista de deseados"
      >
        <HeartIcon className="size-4" />
        {compact ? null : "Inicia sesión para guardar"}
      </ButtonLink>
    );
  }

  const onClick = async () => {
    setMessage(null);
    const outcome = await toggle(gameId);
    if (outcome.ok) {
      setMessage({
        tone: "ok",
        text: outcome.inWishlist ? `${title} se agregó a deseados.` : `${title} se quitó de deseados.`,
      });
    } else {
      setMessage({ tone: "error", text: getUserMessage(outcome.error) });
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", fullWidth && "w-full", className)}>
      <Button
        variant="secondary"
        size={size}
        fullWidth={fullWidth}
        onClick={onClick}
        disabled={pending || status === "loading"}
        aria-pressed={inWishlist}
        aria-label={compact ? `${inWishlist ? "Quitar" : "Agregar"} ${title} ${inWishlist ? "de" : "a"} deseados` : undefined}
        icon={<HeartIcon className={cn("size-4", inWishlist && "fill-current text-brand-300")} />}
      >
        {compact ? null : inWishlist ? "En deseados" : "Agregar a deseados"}
      </Button>
      <span
        aria-live="polite"
        className={cn(
          compact && message?.tone !== "error" ? "sr-only" : "text-xs",
          message?.tone === "error" ? "text-danger-300" : "text-success-300",
        )}
      >
        {message?.text ?? ""}
      </span>
    </div>
  );
}
