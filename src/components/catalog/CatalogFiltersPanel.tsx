"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { inputClasses } from "@/components/ui/TextField";
import { PLATFORMS, RATING_OPTIONS, validatePriceRange } from "@/lib/catalog-filters";
import { cn } from "@/lib/cn";
import type { CatalogFilters, Category } from "@/types/catalog";

interface CatalogFiltersPanelProps {
  filters: CatalogFilters;
  categories: Category[];
  categoriesStatus: "loading" | "error" | "ready";
  onRetryCategories: () => void;
  /** Aplica nuevos filtros (siempre vuelve a la página 1). */
  onChange: (next: CatalogFilters) => void;
}

function Section({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <div className="border-t border-night-600/60 pt-5 first:border-t-0 first:pt-0">
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-fog-50">{legend}</legend>
        {children}
      </fieldset>
    </div>
  );
}

const CHECK = "size-4 shrink-0 rounded border-night-500 bg-night-850 accent-brand-500";

/** Filtros combinables del catálogo. Cada cambio se refleja en la URL. */
export function CatalogFiltersPanel({
  filters,
  categories,
  categoriesStatus,
  onRetryCategories,
  onChange,
}: CatalogFiltersPanelProps) {
  const ids = useId();
  const apply = (patch: Partial<CatalogFilters>) => onChange({ ...filters, ...patch, page: 1 });

  const toggleCategory = (slug: string, checked: boolean) =>
    apply({
      categories: checked ? [...filters.categories, slug] : filters.categories.filter((item) => item !== slug),
    });

  return (
    <div className="flex flex-col gap-5">
      <Section legend="Categorías">
        {categoriesStatus === "loading" ? (
          <p className="flex items-center gap-2 text-sm text-fog-300" role="status">
            <Spinner /> Cargando categorías…
          </p>
        ) : categoriesStatus === "error" ? (
          <div className="flex flex-col items-start gap-2 text-sm text-danger-300" role="alert">
            No pudimos cargar las categorías.
            <Button variant="secondary" size="sm" onClick={onRetryCategories}>
              Reintentar
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 lg:grid-cols-1">
            {categories.map((category) => {
              const id = `${ids}-cat-${category.slug}`;
              return (
                <li key={category.slug}>
                  <label htmlFor={id} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-fog-200 hover:text-fog-50">
                    <input
                      id={id}
                      type="checkbox"
                      className={CHECK}
                      checked={filters.categories.includes(category.slug)}
                      onChange={(event) => toggleCategory(category.slug, event.target.checked)}
                    />
                    {category.name}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section legend="Plataforma">
        <label htmlFor={`${ids}-platform`} className="sr-only">
          Plataforma
        </label>
        <select
          id={`${ids}-platform`}
          value={filters.platform}
          onChange={(event) => apply({ platform: event.target.value })}
          className={cn(inputClasses, "border-night-500 px-3 py-2.5 text-sm")}
        >
          <option value="">Todas las plataformas</option>
          {PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>
              {platform}
            </option>
          ))}
        </select>
      </Section>

      <Section legend="Precio final (CLP)">
        <PriceRangeForm
          key={`${filters.priceMin}|${filters.priceMax}`}
          priceMin={filters.priceMin}
          priceMax={filters.priceMax}
          onApply={(priceMin, priceMax) => apply({ priceMin, priceMax })}
        />
      </Section>

      <Section legend="Ofertas">
        <label htmlFor={`${ids}-offer`} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-fog-200">
          <input
            id={`${ids}-offer`}
            type="checkbox"
            className={CHECK}
            checked={filters.onOffer}
            onChange={(event) => apply({ onOffer: event.target.checked })}
          />
          Solo juegos con oferta vigente
        </label>
      </Section>

      <Section legend="Valoración mínima">
        <div className="flex flex-col gap-1">
          {[null, ...RATING_OPTIONS].map((rating) => {
            const id = `${ids}-rating-${rating ?? "any"}`;
            return (
              <label key={id} htmlFor={id} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-fog-200">
                <input
                  id={id}
                  type="radio"
                  name={`${ids}-rating`}
                  className="size-4 accent-brand-500"
                  checked={filters.minRating === rating}
                  onChange={() => apply({ minRating: rating })}
                />
                {rating === null ? "Cualquiera" : `${rating} estrellas o más`}
              </label>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

interface PriceRangeFormProps {
  priceMin: string;
  priceMax: string;
  onApply: (priceMin: string, priceMax: string) => void;
}

function PriceRangeForm({ priceMin, priceMax, onApply }: PriceRangeFormProps) {
  const [min, setMin] = useState(priceMin);
  const [max, setMax] = useState(priceMax);
  const [error, setError] = useState<string | null>(null);
  const ids = useId();
  const errorId = `${ids}-error`;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validatePriceRange(min.trim(), max.trim());
    setError(message);
    if (!message) onApply(min.trim(), max.trim());
  };

  const field = (id: string, label: string, value: string, set: (value: string) => void) => (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs text-fog-300">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        value={value}
        onChange={(event) => set(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(inputClasses, "px-3 py-2.5", error ? "border-danger-500" : "border-night-500")}
      />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <div className="flex gap-2">
        {field(`${ids}-min`, "Mínimo", min, setMin)}
        {field(`${ids}-max`, "Máximo", max, setMax)}
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger-300" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" variant="secondary" size="sm">
        Aplicar precio
      </Button>
    </form>
  );
}
