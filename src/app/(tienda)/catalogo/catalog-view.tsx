"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ActiveFilters } from "@/components/catalog/ActiveFilters";
import { CatalogFiltersPanel } from "@/components/catalog/CatalogFiltersPanel";
import { CatalogSearchForm } from "@/components/catalog/CatalogSearchForm";
import { GameCard, GameGrid, GameGridSkeleton } from "@/components/catalog/GameCard";
import { Pagination } from "@/components/catalog/Pagination";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FilterIcon } from "@/components/ui/icons";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { inputClasses } from "@/components/ui/TextField";
import { useCategories, useGames } from "@/hooks/use-catalog";
import {
  describeFilters,
  hasActiveFilters,
  parseCatalogParams,
  resetFilters,
  SORT_OPTIONS,
  toCatalogSearch,
  validatePriceRange,
} from "@/lib/catalog-filters";
import { cn } from "@/lib/cn";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";
import type { CatalogFilters, GameSort } from "@/types/catalog";

/**
 * Catálogo público: búsqueda, filtros combinables, orden y paginación. La URL es la fuente de
 * verdad de los criterios, así cualquier búsqueda se puede compartir, recargar o volver atrás.
 */
export function CatalogView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseCatalogParams(new URLSearchParams(searchParams.toString())), [searchParams]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const panelId = useId();
  const sortId = useId();

  // Un rango de precio inválido escrito a mano en la URL no se consulta: se explica.
  const priceError = validatePriceRange(filters.priceMin, filters.priceMax);
  const categories = useCategories();
  const games = useGames(priceError ? null : filters);
  const categoryList = categories.data ?? categories.previousData ?? [];
  const chips = describeFilters(filters, categoryList);

  const navigate = (next: CatalogFilters) => {
    router.push(`${pathname}${toCatalogSearch(next)}`, { scroll: false });
  };
  const hrefForPage = (page: number) => `${pathname}${toCatalogSearch({ ...filters, page })}`;
  const reset = () => navigate(resetFilters(filters));

  const page = games.data;
  const resultsLabel =
    games.status === "success" && page ? pluralize(page.total, "juego encontrado", "juegos encontrados") : "";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl sm:text-4xl">Catálogo</h1>
          <p className="text-fog-300">Busca por título, combina filtros y ordena como prefieras.</p>
        </div>
        <CatalogSearchForm key={filters.q} value={filters.q} onSearch={(q) => navigate({ ...filters, q, page: 1 })} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <aside aria-label="Filtros del catálogo" className="lg:sticky lg:top-24 lg:self-start">
          <Button
            variant="secondary"
            fullWidth
            className="lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls={panelId}
            onClick={() => setFiltersOpen((open) => !open)}
            icon={<FilterIcon className="size-4" />}
          >
            {filtersOpen ? "Ocultar filtros" : `Mostrar filtros${chips.length ? ` (${chips.length})` : ""}`}
          </Button>
          <div id={panelId} className={cn("surface mt-3 p-5 lg:mt-0 lg:block", filtersOpen ? "block" : "hidden")}>
            <h2 className="mb-4 text-lg font-semibold">Filtros</h2>
            <CatalogFiltersPanel
              filters={filters}
              categories={categoryList}
              categoriesStatus={
                categories.status === "error" ? "error" : categoryList.length || categories.status === "success" ? "ready" : "loading"
              }
              onRetryCategories={categories.reload}
              onChange={navigate}
            />
          </div>
        </aside>

        <section aria-labelledby={`${sortId}-results`} className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id={`${sortId}-results`} className="font-sans text-base font-medium text-fog-300">
              <span aria-live="polite">{resultsLabel || "Resultados"}</span>
            </h2>
            <div className="flex items-center gap-2">
              <label htmlFor={sortId} className="whitespace-nowrap text-sm text-fog-300">
                Ordenar por
              </label>
              <select
                id={sortId}
                value={filters.sort}
                onChange={(event) => navigate({ ...filters, sort: event.target.value as GameSort, page: 1 })}
                className={cn(inputClasses, "w-auto border-night-500 py-2 text-sm")}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ActiveFilters chips={chips} onRemove={(chip) => navigate(chip.remove())} onReset={reset} />

          {priceError ? (
            <ErrorState
              title="El rango de precio no es válido"
              description={priceError}
              action={<Button onClick={() => navigate({ ...filters, priceMin: "", priceMax: "", page: 1 })}>Quitar precio</Button>}
            />
          ) : games.status === "loading" || games.status === "idle" ? (
            <GameGridSkeleton count={filters.size} />
          ) : games.status === "error" ? (
            <ErrorState
              title={games.error?.status === 422 ? "Algún criterio de búsqueda no es válido" : "No pudimos cargar el catálogo"}
              description={getUserMessage(games.error)}
              requestId={games.error?.requestId}
              onRetry={games.error?.status === 422 ? undefined : games.reload}
              action={
                hasActiveFilters(filters) ? (
                  <Button variant="ghost" onClick={reset}>
                    Restablecer filtros
                  </Button>
                ) : undefined
              }
            />
          ) : page && page.items.length > 0 ? (
            <>
              <GameGrid>
                {page.items.map((game, index) => (
                  <li key={game.id}>
                    <GameCard
                      game={game}
                      priority={index < 4}
                      actions={
                        <>
                          <AddToCartButton gameId={game.id} title={game.title} size="sm" fullWidth className="min-w-0 flex-1" />
                          <WishlistButton gameId={game.id} title={game.title} size="sm" compact />
                        </>
                      }
                    />
                  </li>
                ))}
              </GameGrid>
              <Pagination page={page.page} pages={page.pages} hrefForPage={hrefForPage} className="pt-2" />
            </>
          ) : page && page.total > 0 ? (
            <EmptyState
              title="Esta página no tiene resultados"
              description={`La búsqueda tiene ${page.pages} ${page.pages === 1 ? "página" : "páginas"}.`}
              action={<ButtonLink href={hrefForPage(1)}>Ir a la primera página</ButtonLink>}
            />
          ) : hasActiveFilters(filters) ? (
            <EmptyState
              title="No encontramos juegos con esos criterios"
              description="Prueba con otra búsqueda o quita algunos filtros."
              action={<Button onClick={reset}>Restablecer filtros</Button>}
            />
          ) : (
            <EmptyState
              title="Aún no hay juegos en el catálogo"
              description="Vuelve más tarde: pronto habrá títulos disponibles."
            />
          )}
        </section>
      </div>
    </div>
  );
}
