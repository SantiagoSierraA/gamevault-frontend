"use client";

import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { gameHref } from "@/components/catalog/GameCard";
import { PriceTag } from "@/components/catalog/PriceTag";
import { Button } from "@/components/ui/Button";
import { TrashIcon } from "@/components/ui/icons";
import { useWishlist } from "@/hooks/use-wishlist";
import { getUserMessage } from "@/lib/errors";
import type { WishlistItem } from "@/types/wishlist";

export function WishlistItemRow({ item }: { item: WishlistItem }) {
  const { toggle, pendingIds } = useWishlist();
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setError(null);
    const outcome = await toggle(item.gameId);
    if (!outcome.ok) setError(getUserMessage(outcome.error));
  };

  return (
    <article className="surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-ice-300">{item.platform}</p>
        <h2 className="truncate text-base font-semibold">
          <Link href={gameHref(item.slug)} className="hover:text-fog-50 hover:underline">
            {item.title}
          </Link>
        </h2>
        <PriceTag
          basePrice={item.basePrice}
          finalPrice={item.finalPrice}
          discountPercent={item.discountPercent}
          hasActiveOffer={item.hasActiveOffer}
        />
        {error ? (
          <p role="alert" className="text-sm text-danger-300">
            {error}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-start gap-2">
        <AddToCartButton gameId={item.gameId} title={item.title} size="sm" />
        <Button
          variant="ghost"
          size="sm"
          onClick={remove}
          disabled={pendingIds.has(item.gameId)}
          icon={<TrashIcon className="size-4" />}
          aria-label={`Quitar ${item.title} de deseados`}
        >
          Quitar
        </Button>
      </div>
    </article>
  );
}
