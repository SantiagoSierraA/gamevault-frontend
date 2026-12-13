"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { useCart } from "@/hooks/use-cart";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";

/**
 * Informa el resultado de fusionar el carrito de invitado al iniciar sesión, con los datos que
 * devolvió el servidor. La regla (sin duplicados) es del backend; aquí solo se explica.
 */
export function CartMergeNotice() {
  const { mergeResult, retryMerge, dismissMergeResult } = useCart();
  if (!mergeResult) return null;

  const dismiss = (
    <button
      type="button"
      onClick={dismissMergeResult}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-fog-300 hover:bg-night-700 hover:text-fog-50"
      aria-label="Cerrar aviso del carrito"
    >
      <CloseIcon className="size-4" />
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="flex items-start gap-2">
        {mergeResult.status === "merged" ? (
          <Alert tone="success" title="Sumamos tu carrito de invitado a tu cuenta" className="flex-1">
            {mergeResult.guestCount !== null
              ? `Traías ${pluralize(mergeResult.guestCount, "juego", "juegos")}. `
              : ""}
            Ahora tu carrito tiene {pluralize(mergeResult.totalCount, "juego", "juegos")}; los juegos que ya
            estaban en tu cuenta no se repiten.{" "}
            <Link href="/carrito" className="font-semibold text-success-300 underline underline-offset-2">
              Ver carrito
            </Link>
          </Alert>
        ) : (
          <Alert
            tone="warning"
            title="No pudimos sumar tu carrito de invitado"
            className="flex-1"
            action={
              <Button variant="secondary" size="sm" onClick={() => void retryMerge()}>
                Reintentar
              </Button>
            }
          >
            {getUserMessage(mergeResult.error)} Tus juegos de invitado siguen guardados en este navegador.
          </Alert>
        )}
        {dismiss}
      </div>
    </div>
  );
}
