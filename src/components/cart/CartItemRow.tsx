"use client";

import Link from "next/link";
import { gameHref } from "@/components/catalog/GameCard";
import { PriceTag } from "@/components/catalog/PriceTag";
import { Button } from "@/components/ui/Button";
import { TrashIcon } from "@/components/ui/icons";
import type { CartItem } from "@/types/cart";

interface CartItemRowProps {
  item: CartItem;
  removing: boolean;
  disabled?: boolean;
  onRemove: (item: CartItem) => void;
}

/** Fila de un juego en el carrito con su precio vigente (informado por el servidor). */
export function CartItemRow({ item, removing, disabled, onRemove }: CartItemRowProps) {
  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-base font-semibold">
          <Link href={gameHref(item.slug)} className="hover:text-pulse-200">
            {item.title}
          </Link>
        </h3>
        {item.hasActiveOffer ? <p className="text-xs text-success-300">Oferta vigente aplicada</p> : null}
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <PriceTag
          className="sm:justify-end"
          basePrice={item.basePrice}
          finalPrice={item.finalPrice}
          discountPercent={item.discountPercent}
          hasActiveOffer={item.hasActiveOffer}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(item)}
          loading={removing}
          disabled={disabled}
          icon={<TrashIcon className="size-4" />}
          aria-label={`Quitar ${item.title} del carrito`}
        >
          <span aria-hidden="true">Quitar</span>
        </Button>
      </div>
    </article>
  );
}
