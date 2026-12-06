"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { GameForm } from "@/components/admin/GameForm";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { gameStatus, StatusBadge } from "@/components/admin/StatusBadge";
import { Alert } from "@/components/ui/Alert";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useAdminCategories, useAdminGame } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { getServices } from "@/services";

export function EditGameView() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = Number(params.id);
  const [version, setVersion] = useState(0);
  const [saved, setSaved] = useState(false);
  const game = useAdminGame(Number.isInteger(id) && id > 0 ? id : null, version);
  const categories = useAdminCategories();

  let content;
  if (!Number.isInteger(id) || id <= 0) {
    content = <ErrorState title="Juego no encontrado" description="El identificador no es válido." />;
  } else if (game.status === "loading" || game.status === "idle" || categories.status === "loading") {
    content = <LoadingState label="Cargando juego…" />;
  } else if (game.status === "error" || !game.data) {
    content = (
      <ErrorState
        title={game.error?.status === 404 ? "Juego no encontrado" : "No pudimos cargar el juego"}
        description={getUserMessage(game.error)}
        requestId={game.error?.requestId}
        onRetry={game.error?.status === 404 ? undefined : game.reload}
      />
    );
  } else if (categories.status === "error" || !categories.data) {
    content = (
      <ErrorState
        title="No pudimos cargar las categorías"
        description={getUserMessage(categories.error)}
        onRetry={categories.reload}
      />
    );
  } else {
    const [tone, label] = gameStatus(game.data);
    content = (
      <>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={tone}>{label}</StatusBadge>
          {game.data.deletedAt ? (
            <span className="text-sm text-fog-400">Está eliminado: restáuralo desde el listado para venderlo.</span>
          ) : null}
        </div>
        {searchParams.get("creado") && version === 0 ? (
          <Alert tone="success" title="Juego creado">
            Ahora puedes subir sus imágenes.
          </Alert>
        ) : null}
        {saved ? <Alert tone="success">Cambios guardados.</Alert> : null}
        <GameForm
          key={version}
          game={game.data}
          categories={categories.data}
          submitLabel="Guardar cambios"
          onSave={async (input) => {
            setSaved(false);
            await getServices().admin.updateGame(id, input);
            setSaved(true);
            setVersion((current) => current + 1);
          }}
        />
        <ImageUploader key={game.data.id} gameId={game.data.id} gameTitle={game.data.title} initialImages={game.data.images} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/juegos" className="inline-flex items-center gap-1 self-start text-sm text-ice-300 hover:underline">
        <ArrowLeftIcon className="size-4" />
        Volver a juegos
      </Link>
      <h1 className="text-3xl">{game.data?.title ?? "Editar juego"}</h1>
      {content}
    </div>
  );
}
