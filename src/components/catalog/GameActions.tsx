"use client";

import { useId } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CartIcon, GridIcon } from "@/components/ui/icons";
import type { GameDetail } from "@/types/catalog";

/**
 * Acciones disponibles en el detalle. El carrito llega con el Módulo 3: mientras tanto el botón
 * se muestra deshabilitado con su motivo, en lugar de simular una compra.
 */
export function GameActions({ game }: { game: GameDetail }) {
  const noteId = useId();
  const firstCategory = game.categories[0];

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="lg"
        variant="secondary"
        fullWidth
        disabled
        aria-describedby={noteId}
        icon={<CartIcon className="size-5" />}
      >
        Agregar al carrito
      </Button>
      <p id={noteId} className="text-xs text-fog-400">
        El carrito y la compra estarán disponibles próximamente.
      </p>
      {firstCategory ? (
        <ButtonLink
          href={`/catalogo?categoria=${encodeURIComponent(firstCategory.slug)}`}
          variant="secondary"
          fullWidth
        >
          <GridIcon className="size-4" />
          Más juegos de {firstCategory.name}
        </ButtonLink>
      ) : null}
    </div>
  );
}
