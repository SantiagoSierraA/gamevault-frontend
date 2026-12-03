"use client";

import { useResource } from "@/hooks/use-resource";
import { toCatalogSearch } from "@/lib/catalog-filters";
import { getServices } from "@/services";
import type { CatalogFilters } from "@/types/catalog";

/** Hooks de lectura del catálogo: las vistas nunca llaman a los adaptadores directamente. */

export function useCategories() {
  return useResource("categories", (signal) => getServices().catalog.listCategories(signal));
}

export function useGames(filters: CatalogFilters | null, key = "games") {
  return useResource(filters ? `${key}:${toCatalogSearch(filters)}:${filters.size}` : null, (signal) =>
    getServices().catalog.listGames(filters as CatalogFilters, signal),
  );
}

export function useGame(slug: string) {
  return useResource(`game:${slug}`, (signal) => getServices().catalog.getGame(slug, signal));
}

export function useReviews(slug: string | null, page: number, size: number, version = 0) {
  return useResource(slug ? `reviews:${slug}:${page}:${size}:${version}` : null, (signal) =>
    getServices().catalog.listReviews(slug as string, page, size, signal),
  );
}
