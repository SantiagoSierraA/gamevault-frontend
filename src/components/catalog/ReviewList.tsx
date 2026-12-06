"use client";

import { useState, type ReactNode } from "react";
import { RatingStars } from "@/components/catalog/RatingStars";
import { Button } from "@/components/ui/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useReviews } from "@/hooks/use-catalog";
import { getUserMessage } from "@/lib/errors";
import { formatDateTime, formatRating, parseServerDateTime, pluralize } from "@/lib/format";

const REVIEWS_PAGE_SIZE = 5;

interface ReviewListProps {
  slug: string;
  ratingAverage: number | null;
  ratingCount: number;
  children?: ReactNode;
  /** Al cambiar se vuelven a pedir las reseñas. */
  version?: number;
}

/**
 * Reseñas públicas. Los comentarios se muestran como texto plano: React escapa
 * el contenido, nunca se interpreta HTML enviado por otras personas.
 */
export function ReviewList({ slug, ratingAverage, ratingCount, children, version = 0 }: ReviewListProps) {
  const [page, setPage] = useState(1);
  const reviews = useReviews(slug, page, REVIEWS_PAGE_SIZE, version);
  const data = reviews.data;

  return (
    <section aria-labelledby="resenas" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="resenas" className="text-2xl">
          Reseñas
        </h2>
        {ratingAverage !== null && ratingCount > 0 ? (
          <p className="flex items-center gap-2 text-sm text-fog-300">
            <RatingStars value={ratingAverage} />
            <span aria-hidden="true" className="font-semibold text-fog-100">
              {formatRating(ratingAverage)}
            </span>
            <span>· {pluralize(ratingCount, "reseña", "reseñas")}</span>
          </p>
        ) : null}
      </div>
      {children}

      {reviews.status === "loading" || reviews.status === "idle" ? (
        <LoadingState label="Cargando reseñas…" className="py-10" />
      ) : reviews.status === "error" ? (
        <ErrorState
          headingLevel="h3"
          title="No pudimos cargar las reseñas"
          description={getUserMessage(reviews.error)}
          requestId={reviews.error?.requestId}
          onRetry={reviews.reload}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          headingLevel="h3"
          title="Todavía no hay reseñas"
          description="Solo quienes tienen el juego en su biblioteca pueden publicar una reseña."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {data.items.map((review) => (
              <li key={review.id}>
                <article className="surface flex flex-col gap-2 p-5">
                  <header className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-sans text-base font-semibold">{review.authorName}</h3>
                    <time dateTime={parseServerDateTime(review.createdAt).toISOString()} className="text-xs text-fog-400">
                      {formatDateTime(review.createdAt)}
                    </time>
                  </header>
                  <RatingStars value={review.rating} />
                  {review.comment ? (
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed text-fog-200">{review.comment}</p>
                  ) : (
                    <p className="text-sm italic text-fog-400">Sin comentario.</p>
                  )}
                </article>
              </li>
            ))}
          </ul>
          {data.pages > 1 ? (
            <nav aria-label="Páginas de reseñas" className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                icon={<ChevronLeftIcon className="size-4" />}
              >
                Anteriores
              </Button>
              <p className="text-sm text-fog-300" aria-live="polite">
                Página {data.page} de {data.pages}
              </p>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= data.pages}
                onClick={() => setPage((value) => value + 1)}
              >
                Siguientes
                <ChevronRightIcon className="size-4" />
              </Button>
            </nav>
          ) : null}
        </>
      )}
    </section>
  );
}
