"use client";

import { LibraryItemCard } from "@/components/library/LibraryItemCard";
import { ButtonLink } from "@/components/ui/Button";
import { GamepadIcon, GridIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useLibrary } from "@/hooks/use-library";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";

export function LibraryView() {
  const library = useLibrary();
  const items = library.data;

  let content;
  if (library.status === "loading" || library.status === "idle") {
    content = <LoadingState label="Cargando tu biblioteca…" />;
  } else if (library.status === "error") {
    content = (
      <ErrorState
        title="No pudimos cargar tu biblioteca"
        description={getUserMessage(library.error)}
        requestId={library.error?.requestId}
        onRetry={library.reload}
      />
    );
  } else if (!items || items.length === 0) {
    content = (
      <EmptyState
        icon={<GamepadIcon className="size-7 text-ice-300" />}
        title="Tu biblioteca está vacía"
        description="Los juegos que compres aparecerán aquí. También podrás publicar una reseña de cada uno."
        action={
          <ButtonLink href="/catalogo">
            <GridIcon className="size-4" />
            Explorar catálogo
          </ButtonLink>
        }
      />
    );
  } else {
    content = (
      <>
        <p className="text-sm text-fog-300" aria-live="polite">
          {pluralize(items.length, "juego", "juegos")}
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <li key={item.gameId}>
              <LibraryItemCard item={item} />
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-4xl">Mi biblioteca</h1>
        <p className="text-fog-300">Los juegos que ya compraste en GameVault UCN.</p>
      </header>
      {content}
    </div>
  );
}
