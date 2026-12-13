import { GAME_SORTS, type CatalogFilters, type Category, type GameSort } from "@/types/catalog";

/**
 * Filtros del catálogo sincronizados con la URL (enlazables, compatibles con atrás/adelante).
 * Funciones puras: parsean, validan, serializan y describen los criterios aplicados.
 *
 * Parámetros de la URL: q, categoria (repetible), plataforma, precio_min, precio_max,
 * oferta=1, valoracion, orden y pagina.
 */

export const CATALOG_PAGE_SIZE = 12;
export const DEFAULT_SORT: GameSort = "popularity_desc";

/** Plataformas del catálogo (el backend la guarda como texto libre y no expone una lista). */
export const PLATFORMS = ["PC", "PlayStation 5", "Xbox Series X", "Nintendo Switch"] as const;

export const SORT_OPTIONS: { value: GameSort; label: string }[] = [
  { value: "popularity_desc", label: "Más populares" },
  { value: "release_date_desc", label: "Más recientes" },
  { value: "price_asc", label: "Precio: menor a mayor" },
  { value: "price_desc", label: "Precio: mayor a menor" },
  { value: "title_asc", label: "Título: A–Z" },
  { value: "title_desc", label: "Título: Z–A" },
  { value: "release_date_asc", label: "Más antiguos" },
  { value: "popularity_asc", label: "Menos populares" },
];

export const RATING_OPTIONS = [4, 3, 2, 1] as const;

export function defaultFilters(): CatalogFilters {
  return {
    q: "",
    categories: [],
    platform: "",
    priceMin: "",
    priceMax: "",
    onOffer: false,
    minRating: null,
    sort: DEFAULT_SORT,
    page: 1,
    size: CATALOG_PAGE_SIZE,
  };
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parsePriceParam(raw: string | null): string {
  if (!raw) return "";
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? String(Math.floor(value)) : "";
}

/** Lee la URL tolerando valores manipulados: lo inválido se descarta en lugar de fallar. */
export function parseCatalogParams(params: URLSearchParams): CatalogFilters {
  const filters = defaultFilters();
  filters.q = (params.get("q") ?? "").slice(0, 255);
  filters.categories = [...new Set(params.getAll("categoria").filter((slug) => SLUG_RE.test(slug)))];
  const platform = params.get("plataforma") ?? "";
  filters.platform = (PLATFORMS as readonly string[]).includes(platform) ? platform : "";
  filters.priceMin = parsePriceParam(params.get("precio_min"));
  filters.priceMax = parsePriceParam(params.get("precio_max"));
  filters.onOffer = params.get("oferta") === "1";
  const rating = Number(params.get("valoracion"));
  filters.minRating = Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : null;
  const sort = params.get("orden");
  filters.sort = sort && (GAME_SORTS as readonly string[]).includes(sort) ? (sort as GameSort) : DEFAULT_SORT;
  const page = Number(params.get("pagina"));
  filters.page = Number.isInteger(page) && page >= 1 ? page : 1;
  return filters;
}

/** Serializa solo lo que difiere de los valores por defecto (URLs cortas y estables). */
export function toCatalogSearch(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  for (const slug of filters.categories) params.append("categoria", slug);
  if (filters.platform) params.set("plataforma", filters.platform);
  if (filters.priceMin) params.set("precio_min", filters.priceMin);
  if (filters.priceMax) params.set("precio_max", filters.priceMax);
  if (filters.onOffer) params.set("oferta", "1");
  if (filters.minRating !== null) params.set("valoracion", String(filters.minRating));
  if (filters.sort !== DEFAULT_SORT) params.set("orden", filters.sort);
  if (filters.page > 1) params.set("pagina", String(filters.page));
  const search = params.toString();
  return search ? `?${search}` : "";
}

/**
 * Validación de la interfaz antes de consultar: evita una solicitud inútil, pero el servidor
 * sigue siendo quien valida (422).
 */
export function validatePriceRange(priceMin: string, priceMax: string): string | null {
  const isValid = (value: string) => value === "" || (/^\d+$/.test(value) && Number(value) >= 0);
  if (!isValid(priceMin) || !isValid(priceMax)) return "Ingresa montos enteros mayores o iguales a 0.";
  if (priceMin !== "" && priceMax !== "" && Number(priceMin) > Number(priceMax)) {
    return "El precio mínimo no puede ser mayor que el máximo.";
  }
  return null;
}

/** Hay algún criterio que restrinja resultados (el orden no cuenta). */
export function hasActiveFilters(filters: CatalogFilters): boolean {
  return describeFilters(filters, []).length > 0;
}

export interface FilterChip {
  key: string;
  label: string;
  /** Filtros resultantes al quitar este criterio (vuelve a la página 1). */
  remove: () => CatalogFilters;
}

const priceLabel = (value: string) => `$${Number(value).toLocaleString("es-CL")}`;

/** Chips de "criterios aplicados", cada uno con la acción para quitarlo. */
export function describeFilters(filters: CatalogFilters, categories: Category[]): FilterChip[] {
  const base = { ...filters, page: 1 };
  const chips: FilterChip[] = [];
  if (filters.q.trim()) {
    chips.push({ key: "q", label: `Búsqueda: “${filters.q.trim()}”`, remove: () => ({ ...base, q: "" }) });
  }
  for (const slug of filters.categories) {
    const name = categories.find((category) => category.slug === slug)?.name ?? slug;
    chips.push({
      key: `categoria-${slug}`,
      label: `Categoría: ${name}`,
      remove: () => ({ ...base, categories: filters.categories.filter((item) => item !== slug) }),
    });
  }
  if (filters.platform) {
    chips.push({ key: "plataforma", label: `Plataforma: ${filters.platform}`, remove: () => ({ ...base, platform: "" }) });
  }
  if (filters.priceMin || filters.priceMax) {
    const label =
      filters.priceMin && filters.priceMax
        ? `Precio: ${priceLabel(filters.priceMin)} – ${priceLabel(filters.priceMax)}`
        : filters.priceMin
          ? `Precio desde ${priceLabel(filters.priceMin)}`
          : `Precio hasta ${priceLabel(filters.priceMax)}`;
    chips.push({ key: "precio", label, remove: () => ({ ...base, priceMin: "", priceMax: "" }) });
  }
  if (filters.onOffer) {
    chips.push({ key: "oferta", label: "Solo ofertas", remove: () => ({ ...base, onOffer: false }) });
  }
  if (filters.minRating !== null) {
    chips.push({
      key: "valoracion",
      label: `${filters.minRating}+ estrellas`,
      remove: () => ({ ...base, minRating: null }),
    });
  }
  return chips;
}

/** Restablece los criterios conservando el orden elegido. */
export function resetFilters(filters: CatalogFilters): CatalogFilters {
  return { ...defaultFilters(), sort: filters.sort };
}
