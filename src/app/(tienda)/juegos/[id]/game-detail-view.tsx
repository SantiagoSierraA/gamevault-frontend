"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ClassificationBadge } from "@/components/catalog/ClassificationBadge";
import { GameActions } from "@/components/catalog/GameActions";
import { GameGallery } from "@/components/catalog/GameGallery";
import { PriceTag } from "@/components/catalog/PriceTag";
import { RatingStars } from "@/components/catalog/RatingStars";
import { ReviewList } from "@/components/catalog/ReviewList";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useGame } from "@/hooks/use-catalog";
import { getClassification } from "@/lib/classifications";
import { getUserMessage } from "@/lib/errors";
import { formatDate, formatRating, pluralize } from "@/lib/format";

export function GameDetailView() {
  const params = useParams<{ id: string }>();
  const slug = decodeURIComponent(params.id ?? "");
  const game = useGame(slug);
  // Al publicar se cambia para volver a pedir las reseñas.
  const [reviewsVersion, setReviewsVersion] = useState(0);

  if (game.status === "loading" || game.status === "idle") {
    return <LoadingState label="Cargando juego…" className="flex-1" />;
  }

  if (game.status === "error" || !game.data) {
    const notFound = game.error?.status === 404 || game.error?.status === 422;
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        {notFound ? (
          <EmptyState
            headingLevel="h1"
            title="No encontramos este juego"
            description="Puede que el enlace esté mal escrito o que el juego ya no esté a la venta."
            action={<ButtonLink href="/catalogo">Ir al catálogo</ButtonLink>}
          />
        ) : (
          <ErrorState
            headingLevel="h1"
            title="No pudimos cargar el juego"
            description={getUserMessage(game.error)}
            requestId={game.error?.requestId}
            onRetry={game.reload}
            action={
              <ButtonLink href="/catalogo" variant="ghost">
                Volver al catálogo
              </ButtonLink>
            }
          />
        )}
      </div>
    );
  }

  const detail = game.data;
  const classification = getClassification(detail.slug);
  const releaseDate = formatDate(detail.releaseDate);
  const facts: { term: string; value: string | null }[] = [
    { term: "Plataforma", value: detail.platform },
    { term: "Desarrollador", value: detail.developer },
    { term: "Editor", value: detail.publisher },
    { term: "Lanzamiento", value: releaseDate },
    { term: "Clasificación", value: classification ? `${classification.code} · ${classification.label}` : null },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      <nav aria-label="Ruta de navegación">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-fog-400">
          <li>
            <Link href="/catalogo" className="inline-flex items-center gap-1.5 hover:text-fog-100">
              <ArrowLeftIcon className="size-4" />
              Catálogo
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="truncate text-fog-200">
            {detail.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
        <GameGallery title={detail.title} images={detail.images} />

        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ice-300">{detail.platform}</span>
              <ClassificationBadge slug={detail.slug} />
              {detail.hasActiveOffer ? (
                <span className="rounded-md bg-brand-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                  Oferta vigente
                </span>
              ) : null}
            </div>
            <h1 className="text-3xl leading-tight sm:text-4xl">{detail.title}</h1>
            {detail.ratingAverage !== null && detail.ratingCount > 0 ? (
              <a href="#resenas" className="inline-flex w-fit items-center gap-2 text-sm text-fog-300 hover:text-fog-100">
                <RatingStars value={detail.ratingAverage} />
                <span aria-hidden="true">{formatRating(detail.ratingAverage)}</span>
                <span>({pluralize(detail.ratingCount, "reseña", "reseñas")})</span>
              </a>
            ) : (
              <p className="text-sm text-fog-400">Sin reseñas todavía</p>
            )}
          </header>

          <div className="surface flex flex-col gap-4 p-5">
            <PriceTag
              size="lg"
              basePrice={detail.basePrice}
              finalPrice={detail.finalPrice}
              discountPercent={detail.discountPercent}
              hasActiveOffer={detail.hasActiveOffer}
            />
            <p className="text-xs text-fog-400">
              Precio informado por el servidor. El monto definitivo se confirma al momento de la compra.
            </p>
            <GameActions game={detail} />
          </div>

          {detail.categories.length ? (
            <div className="flex flex-col gap-2">
              <h2 className="font-sans text-sm font-semibold text-fog-300">Categorías</h2>
              <ul className="flex flex-wrap gap-2">
                {detail.categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/catalogo?categoria=${encodeURIComponent(category.slug)}`}
                      className="inline-flex min-h-9 items-center rounded-full border border-night-500 px-3 text-sm text-fog-200 hover:border-ice-400/70 hover:text-fog-50"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section aria-labelledby="acerca" className="flex flex-col gap-4">
          <h2 id="acerca" className="text-2xl">
            Acerca del juego
          </h2>
          <p className="whitespace-pre-line leading-relaxed text-fog-200">
            {detail.description || "Este juego aún no tiene descripción."}
          </p>
        </section>
        <section aria-labelledby="ficha" className="flex flex-col gap-4">
          <h2 id="ficha" className="text-2xl">
            Ficha técnica
          </h2>
          <dl className="surface divide-y divide-night-600/60 px-5">
            {facts
              .filter((fact) => fact.value)
              .map((fact) => (
                <div key={fact.term} className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-fog-400">{fact.term}</dt>
                  <dd className="text-right font-medium text-fog-100">{fact.value}</dd>
                </div>
              ))}
          </dl>
          {classification ? (
            <p className="text-xs text-fog-400">La clasificación es referencial y la define GameVault UCN.</p>
          ) : null}
        </section>
      </div>

      <ReviewList
        version={reviewsVersion}
        slug={detail.slug}
        ratingAverage={detail.ratingAverage}
        ratingCount={detail.ratingCount}
      >
        <ReviewForm
          gameId={detail.id}
          title={detail.title}
          onPublished={() => setReviewsVersion((value) => value + 1)}
        />
      </ReviewList>
    </div>
  );
}
