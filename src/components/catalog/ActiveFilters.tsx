"use client";

import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import type { FilterChip } from "@/lib/catalog-filters";

interface ActiveFiltersProps {
  chips: FilterChip[];
  onRemove: (chip: FilterChip) => void;
  onReset: () => void;
}

/** Criterios aplicados visibles, cada uno quitable, y restablecimiento de todos. */
export function ActiveFilters({ chips, onRemove, onReset }: ActiveFiltersProps) {
  if (chips.length === 0) return null;
  return (
    <section aria-label="Criterios aplicados" className="flex flex-wrap items-center gap-2">
      <h2 className="sr-only">Criterios aplicados</h2>
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li key={chip.key}>
            <button
              type="button"
              onClick={() => onRemove(chip)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-brand-400/50 bg-brand-600/15 py-1 pl-3 pr-2 text-sm text-brand-200 transition-colors hover:border-brand-300 hover:bg-brand-600/25"
            >
              {chip.label}
              <CloseIcon className="size-4" />
              <span className="sr-only">(quitar criterio)</span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" onClick={onReset}>
        Restablecer filtros
      </Button>
    </section>
  );
}
