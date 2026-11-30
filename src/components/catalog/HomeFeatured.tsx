"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { GameCard, GameGrid, GameGridSkeleton } from "@/components/catalog/GameCard";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, TagIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useCategories, useGames } from "@/hooks/use-catalog";
import { defaultFilters } from "@/lib/catalog-filters";
import { getUserMessage } from "@/lib/errors";
import type { CatalogFilters } from "@/types/catalog";

const OFFERS: CatalogFilters = { ...defaultFilters(), onOffer: true, sort: "popularity_desc", size: 4 };
const POPULAR: CatalogFilters = { ...defaultFilters(), sort: "popularity_desc", size: 8 };

function ShelfHeader({ id, title, description, href, linkLabel }: {
  id: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="border-l-4 border-brand-400 pl-3 text-2xl sm:text-3xl">
          {title}
        </h2>
        <p className="pl-4 text-fog-300">{description}</p>
      </div>
      <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300">
        {linkLabel}
        <ArrowRightIcon className="size-4" />
      </Link>
    </div>
  );
}

function GameShelf({ filters, cacheKey, empty }: { filters: CatalogFilters; cacheKey: string; empty: ReactNode }) {
  const games = useGames(filters, cacheKey);
  if (games.status === "loading" || games.status === "idle") return <GameGridSkeleton count={filters.size} />;
  if (games.status === "error") {
    return (
      <ErrorState
        headingLevel="h3"
        description={getUserMessage(games.error)}
        requestId={games.error?.requestId}
        onRetry={games.reload}
      />
    );
  }
  if (!games.data || games.data.items.length === 0) return <>{empty}</>;
  return (
    <GameGrid>
      {games.data.items.map((game) => (
        <li key={game.id}>
          <GameCard
            game={game}
            actions={<AddToCartButton gameId={game.id} title={game.title} size="sm" fullWidth />}
          />
        </li>
      ))}
    </GameGrid>
  );
}

/** Contenido destacado de la portada: ofertas vigentes, populares y accesos por categoría. */
export function HomeFeatured() {
  const categories = useCategories();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-4 pb-20 pt-12 sm:px-6 lg:px-8">
      <section aria-labelledby="ofertas" className="flex flex-col gap-6">
        <ShelfHeader
          id="ofertas"
          title="Ofertas vigentes"
          description="Descuentos activos informados por la tienda."
          href="/catalogo?oferta=1"
          linkLabel="Ver todas"
        />
        <GameShelf
          filters={OFFERS}
          cacheKey="home-offers"
          empty={
            <EmptyState
              headingLevel="h3"
              icon={<TagIcon className="size-7 text-ice-300" />}
              title="No hay ofertas activas en este momento"
              description="Revisa el catálogo completo: siempre hay algo nuevo por descubrir."
              action={<ButtonLink href="/catalogo">Ver catálogo</ButtonLink>}
            />
          }
        />
      </section>

      <section aria-labelledby="populares" className="flex flex-col gap-6">
        <ShelfHeader
          id="populares"
          title="Los más populares"
          description="Los títulos que más se compran en GameVault."
          href="/catalogo"
          linkLabel="Ver catálogo"
        />
        <GameShelf
          filters={POPULAR}
          cacheKey="home-popular"
          empty={
            <EmptyState
              headingLevel="h3"
              title="Aún no hay juegos en el catálogo"
              description="Vuelve más tarde: pronto habrá títulos disponibles."
            />
          }
        />
      </section>

      {categories.status === "success" && categories.data && categories.data.length > 0 ? (
        <section aria-labelledby="categorias" className="flex flex-col gap-6">
          <h2 id="categorias" className="text-2xl sm:text-3xl">
            Explora por categoría
          </h2>
          <ul className="flex flex-wrap gap-2">
            {categories.data.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/catalogo?categoria=${encodeURIComponent(category.slug)}`}
                  className="inline-flex min-h-11 items-center rounded-xl border border-night-500 bg-night-800/70 px-4 text-sm font-medium text-fog-100 transition-colors hover:border-brand-400/70 hover:bg-night-750"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
