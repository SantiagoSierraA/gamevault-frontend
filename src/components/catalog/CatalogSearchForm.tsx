"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { inputClasses } from "@/components/ui/TextField";
import { cn } from "@/lib/cn";

interface CatalogSearchFormProps {
  /** Búsqueda aplicada (la de la URL). Monta el componente con `key={value}` para sincronizar. */
  value: string;
  onSearch: (query: string) => void;
}

/** Búsqueda textual en título y descripción. Se aplica al enviar, no en cada tecla. */
export function CatalogSearchForm({ value, onSearch }: CatalogSearchFormProps) {
  const [draft, setDraft] = useState(value);
  const inputId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(draft.trim());
  };

  return (
    <form role="search" aria-label="Buscar en el catálogo" onSubmit={submit} className="flex w-full gap-2">
      <label htmlFor={inputId} className="sr-only">
        Buscar juegos por título o descripción
      </label>
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-fog-400" />
        <input
          id={inputId}
          type="search"
          value={draft}
          maxLength={255}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Buscar por título o descripción"
          autoComplete="off"
          enterKeyHint="search"
          className={cn(inputClasses, "border-night-500 pl-11 pr-11 [&::-webkit-search-cancel-button]:hidden")}
        />
        {draft ? (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              if (value) onSearch("");
            }}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-fog-300 hover:bg-night-700 hover:text-fog-50"
            aria-label="Borrar búsqueda"
          >
            <CloseIcon className="size-4" />
          </button>
        ) : null}
      </div>
      <Button type="submit" icon={<SearchIcon className="size-4" />}>
        <span className="sr-only sm:not-sr-only">Buscar</span>
      </Button>
    </form>
  );
}
