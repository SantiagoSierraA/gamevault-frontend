import Link from "next/link";
import type { ReactNode } from "react";
import { ClassificationBadge } from "@/components/catalog/ClassificationBadge";
import { GameCover } from "@/components/catalog/GameCover";
import { PriceTag } from "@/components/catalog/PriceTag";
import { cn } from "@/lib/cn";
import type { GameSummary } from "@/types/catalog";

interface GameCardProps {
  game: GameSummary;
  /** Nivel del título según la jerarquía de la página donde se usa. */
  headingLevel?: "h2" | "h3";
  priority?: boolean;
  /** Acciones adicionales (p. ej. carrito en el Módulo 3). Quedan fuera del enlace principal. */
  actions?: ReactNode;
  className?: string;
}

export function gameHref(slug: string): string {
  return `/juegos/${encodeURIComponent(slug)}`;
}

/**
 * Tarjeta reutilizable de videojuego. Todo el bloque es clicable mediante un único enlace en el
 * título (un solo punto de tabulación por tarjeta), y las acciones extra siguen siendo accesibles.
 */
export function GameCard({ game, headingLevel: Heading = "h3", priority, actions, className }: GameCardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-night-600/70",
        "bg-night-800/80 transition duration-200 hover:-translate-y-0.5 hover:border-volt-400/60 hover:shadow-[var(--shadow-glow)]",
        "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-pulse-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-night-700">
        <GameCover
          src={game.coverImageUrl}
          alt=""
          priority={priority}
          className="size-full transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div className="absolute left-2 top-2 flex gap-1.5">
          {game.hasActiveOffer ? (
            <span className="rounded-md bg-volt-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
              Oferta
            </span>
          ) : null}
        </div>
        <ClassificationBadge slug={game.slug} className="absolute right-2 top-2" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-pulse-300">{game.platform}</p>
          <Heading className="text-base font-semibold leading-snug">
            <Link
              href={gameHref(game.slug)}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {game.title}
            </Link>
          </Heading>
        </div>
        <PriceTag
          className="mt-auto"
          basePrice={game.basePrice}
          finalPrice={game.finalPrice}
          discountPercent={game.discountPercent}
          hasActiveOffer={game.hasActiveOffer}
        />
        {actions ? <div className="relative z-10 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </article>
  );
}

/** Esqueleto de una tarjeta mientras carga el catálogo. */
export function GameCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col overflow-hidden rounded-[var(--radius-card)] border border-night-600/50 bg-night-800/60 motion-reduce:animate-none">
      <div className="aspect-[3/4] bg-night-700" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded bg-night-600" />
        <div className="h-4 w-3/4 rounded bg-night-600" />
        <div className="h-5 w-1/2 rounded bg-night-600" />
      </div>
    </div>
  );
}

export function GameGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul role="list" className={cn("grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4", className)}>
      {children}
    </ul>
  );
}

export function GameGridSkeleton({ count = 8, label = "Cargando juegos…" }: { count?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, index) => (
          <GameCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
