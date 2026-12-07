"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { gameStatus, StatusBadge } from "@/components/admin/StatusBadge";
import { CatalogSearchForm } from "@/components/catalog/CatalogSearchForm";
import { Pagination } from "@/components/catalog/Pagination";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { GamepadIcon, RefreshIcon, TrashIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useAdminGames } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { formatPrice, pluralize } from "@/lib/format";
import { getServices } from "@/services";
import type { AdminGameListItem } from "@/types/admin";

const PAGE_SIZE = 10;

function gamesHref(q: string, page: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/juegos?${query}` : "/admin/juegos";
}

export function AdminGamesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "", 10) || 1);
  const [version, setVersion] = useState(0);
  const games = useAdminGames(q, page, PAGE_SIZE, version);
  const [toDelete, setToDelete] = useState<AdminGameListItem | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const run = async (game: AdminGameListItem, action: "delete" | "restore") => {
    setBusyId(game.id);
    setFeedback(null);
    try {
      if (action === "delete") await getServices().admin.deleteGame(game.id);
      else await getServices().admin.restoreGame(game.id);
      setFeedback({
        tone: "success",
        text: action === "delete" ? `${game.title} se eliminó. Puedes restaurarlo.` : `${game.title} se restauró.`,
      });
      setVersion((current) => current + 1);
    } catch (error) {
      setFeedback({ tone: "error", text: getUserMessage(error) });
    } finally {
      // Otra fila pudo empezar su propia acción mientras tanto.
      setBusyId((current) => (current === game.id ? null : current));
      setToDelete(null);
    }
  };

  const data = games.data;
  let content;
  if (games.status === "loading" || games.status === "idle") {
    content = <LoadingState label="Cargando juegos…" />;
  } else if (games.status === "error" || !data) {
    content = (
      <ErrorState
        title="No pudimos cargar los juegos"
        description={getUserMessage(games.error)}
        requestId={games.error?.requestId}
        onRetry={games.reload}
      />
    );
  } else if (data.items.length === 0) {
    content = (
      <EmptyState
        icon={<GamepadIcon className="size-7 text-ice-300" />}
        title={q ? "Sin resultados" : "Aún no hay juegos"}
        description={q ? `Ningún juego coincide con "${q}".` : "Crea el primer juego del catálogo."}
      />
    );
  } else {
    content = (
      <>
        <p className="text-sm text-fog-300" aria-live="polite">
          {pluralize(data.total, "juego", "juegos")}
        </p>
        <ul className="flex flex-col gap-3">
          {data.items.map((game) => {
            const [tone, label] = gameStatus(game);
            const busy = busyId === game.id;
            return (
              <li key={game.id} className="surface flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
                  <Link href={`/admin/juegos/${game.id}`} className="truncate font-semibold text-fog-50 hover:underline">
                    {game.title}
                  </Link>
                  <span className="text-sm text-fog-400">
                    {game.platform} · {formatPrice(game.basePrice)} · {game.slug}
                  </span>
                </div>
                <StatusBadge tone={tone}>{label}</StatusBadge>
                <div className="flex gap-2">
                  {game.deletedAt ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busy}
                      loadingText="Restaurando…"
                      icon={<RefreshIcon className="size-4" />}
                      onClick={() => run(game, "restore")}
                      aria-label={`Restaurar ${game.title}`}
                    >
                      Restaurar
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy}
                      icon={<TrashIcon className="size-4" />}
                      onClick={() => setToDelete(game)}
                      aria-label={`Eliminar ${game.title}`}
                    >
                      Eliminar
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <Pagination page={data.page} pages={data.pages} hrefForPage={(target) => gamesHref(q, target)} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl">Juegos</h1>
          <p className="text-fog-300">Todo el catálogo, incluidos los juegos inactivos y eliminados.</p>
        </div>
        <ButtonLink href="/admin/juegos/nuevo">Nuevo juego</ButtonLink>
      </header>
      <CatalogSearchForm key={q} value={q} onSearch={(next) => router.push(gamesHref(next.trim(), 1))} />
      {feedback ? <Alert tone={feedback.tone}>{feedback.text}</Alert> : null}
      {content}
      <ConfirmDialog
        open={toDelete !== null}
        title={`¿Eliminar ${toDelete?.title ?? "el juego"}?`}
        description="Dejará de verse en la tienda. Es un borrado lógico: podrás restaurarlo desde esta lista."
        confirmLabel="Eliminar"
        confirmVariant="danger"
        busy={toDelete !== null && busyId === toDelete.id}
        busyLabel="Eliminando…"
        onConfirm={() => toDelete && run(toDelete, "delete")}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
