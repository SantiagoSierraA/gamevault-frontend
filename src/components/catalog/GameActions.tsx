"use client";

import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ButtonLink } from "@/components/ui/Button";
import { GridIcon } from "@/components/ui/icons";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import type { GameDetail } from "@/types/catalog";

/** Acciones del detalle: carrito, deseados y seguir explorando la categoría. */
export function GameActions({ game }: { game: GameDetail }) {
  const firstCategory = game.categories[0];

  return (
    <div className="flex flex-col gap-3">
      <AddToCartButton gameId={game.id} title={game.title} size="lg" fullWidth />
      <WishlistButton gameId={game.id} title={game.title} fullWidth />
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
