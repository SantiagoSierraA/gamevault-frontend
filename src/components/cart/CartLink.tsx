"use client";

import Link from "next/link";
import { CartIcon } from "@/components/ui/icons";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/cn";

/** Acceso al carrito con la cantidad de juegos (anunciada en el nombre accesible). */
export function CartLink({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { count, status } = useCart();
  const label = status === "ready" ? `Carrito, ${count} ${count === 1 ? "juego" : "juegos"}` : "Carrito";

  return (
    <Link
      href="/carrito"
      onClick={onNavigate}
      aria-label={label}
      className={cn(
        "relative grid size-11 place-items-center rounded-xl text-fog-200 transition-colors hover:bg-night-700 hover:text-fog-50",
        className,
      )}
    >
      <CartIcon className="size-6" />
      {status === "ready" && count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[0.7rem] font-bold leading-5 text-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
