"use client";

import { useState } from "react";
import { Button, ButtonLink, type ButtonSize } from "@/components/ui/Button";
import { CartIcon, CheckCircleIcon } from "@/components/ui/icons";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/cn";
import { getUserMessage } from "@/lib/errors";

interface AddToCartButtonProps {
  gameId: number;
  title: string;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Versión compacta para tarjetas: solo ícono, con nombre accesible completo. */
  compact?: boolean;
  className?: string;
}

/**
 * Agrega un juego al carrito. Mientras la solicitud está en curso el botón queda deshabilitado
 * (sin envíos repetidos); si el juego ya está en el carrito ofrece ir a verlo.
 */
export function AddToCartButton({ gameId, title, size = "md", fullWidth, compact, className }: AddToCartButtonProps) {
  const { addItem, isInCart, pendingIds, status } = useCart();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const pending = pendingIds.has(gameId);
  const inCart = isInCart(gameId);
  // En tarjetas (sm/compacto) el texto es corto: el nombre accesible incluye el título del juego.
  const terse = compact || size === "sm";

  const add = async () => {
    setMessage(null);
    try {
      await addItem(gameId);
      setMessage({ tone: "ok", text: `${title} se agregó al carrito.` });
    } catch (caught) {
      setMessage({ tone: "error", text: getUserMessage(caught) });
    }
  };

  const feedback = (
    <span
      aria-live="polite"
      className={cn(
        // En tarjetas la confirmación solo se anuncia; un error sí se muestra.
        terse && message?.tone !== "error" ? "sr-only" : "text-xs",
        message?.tone === "error" ? "text-danger-300" : "text-success-300",
      )}
    >
      {message?.text ?? ""}
    </span>
  );

  if (inCart && !pending) {
    return (
      <div className={cn("flex flex-col gap-1.5", fullWidth && "w-full", className)}>
        <ButtonLink
          href="/carrito"
          variant="secondary"
          size={size}
          fullWidth={fullWidth}
          aria-label={terse ? `${title} está en el carrito. Ver carrito` : undefined}
        >
          <CheckCircleIcon className="size-4 text-success-300" />
          {compact ? null : terse ? "En el carrito" : "En el carrito · Ver carrito"}
        </ButtonLink>
        {feedback}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", fullWidth && "w-full", className)}>
      <Button
        size={size}
        fullWidth={fullWidth}
        onClick={add}
        loading={pending}
        disabled={status === "loading"}
        loadingText={compact ? undefined : "Agregando…"}
        icon={<CartIcon className="size-4" />}
        aria-label={terse ? `Agregar ${title} al carrito` : undefined}
      >
        {compact ? null : terse ? "Agregar" : "Agregar al carrito"}
      </Button>
      {feedback}
    </div>
  );
}
