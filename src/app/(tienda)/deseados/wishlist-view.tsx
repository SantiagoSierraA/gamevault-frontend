"use client";

import { ButtonLink } from "@/components/ui/Button";
import { GridIcon, HeartIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { WishlistItemRow } from "@/components/wishlist/WishlistItemRow";
import { useWishlist } from "@/hooks/use-wishlist";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/format";

/** Los precios los calcula el servidor; aquí solo se muestran. */
export function WishlistView() {
  const { status, items, error, refresh } = useWishlist();

  let content;
  if (status === "loading" || status === "idle") {
    content = <LoadingState label="Cargando tu lista de deseados…" />;
  } else if (status === "error") {
    content = (
      <ErrorState
        title="No pudimos cargar tu lista de deseados"
        description={getUserMessage(error)}
        requestId={error?.requestId}
        onRetry={() => void refresh()}
      />
    );
  } else if (items.length === 0) {
    content = (
      <EmptyState
        icon={<HeartIcon className="size-7 text-ice-300" />}
        title="Tu lista de deseados está vacía"
        description="Guarda juegos desde el catálogo con el botón del corazón para seguir sus precios."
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
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.gameId}>
              <WishlistItemRow item={item} />
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-4xl">Lista de deseados</h1>
        <p className="text-fog-300">Los juegos que quieres seguir. Los precios y ofertas los informa el servidor.</p>
      </header>
      {content}
    </div>
  );
}
