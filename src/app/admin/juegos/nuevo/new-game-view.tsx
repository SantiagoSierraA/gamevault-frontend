"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { GameForm } from "@/components/admin/GameForm";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useAdminCategories } from "@/hooks/use-admin";
import { getUserMessage } from "@/lib/errors";
import { getServices } from "@/services";

export function NewGameView() {
  const router = useRouter();
  const categories = useAdminCategories();

  let content;
  if (categories.status === "loading" || categories.status === "idle") {
    content = <LoadingState label="Preparando el formulario…" />;
  } else if (categories.status === "error" || !categories.data) {
    content = (
      <ErrorState
        title="No pudimos cargar las categorías"
        description={getUserMessage(categories.error)}
        onRetry={categories.reload}
      />
    );
  } else {
    content = (
      <GameForm
        game={null}
        categories={categories.data}
        submitLabel="Crear juego"
        onSave={async (input) => {
          const game = await getServices().admin.createGame(input);
          router.push(`/admin/juegos/${game.id}?creado=1`);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/juegos" className="inline-flex items-center gap-1 self-start text-sm text-ice-300 hover:underline">
        <ArrowLeftIcon className="size-4" />
        Volver a juegos
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Nuevo juego</h1>
        <p className="text-fog-300">Las imágenes se suben después de crearlo.</p>
      </header>
      {content}
    </div>
  );
}
