"use client";

import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { StarIcon } from "@/components/ui/icons";
import { inputClasses } from "@/components/ui/TextField";
import { useForm } from "@/hooks/use-form";
import { useLibrary } from "@/hooks/use-library";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { getFieldErrors, getUserMessage, toAppError } from "@/lib/errors";
import { loginHref } from "@/lib/navigation";
import { getServices } from "@/services";

const MAX_COMMENT = 2000;

interface ReviewValues {
  rating: string;
  comment: string;
}

function validate(values: ReviewValues): Partial<Record<keyof ReviewValues, string>> {
  const errors: Partial<Record<keyof ReviewValues, string>> = {};
  const rating = Number(values.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Elige un puntaje de 1 a 5 estrellas.";
  if (values.comment.length > MAX_COMMENT) errors.comment = `El comentario admite hasta ${MAX_COMMENT} caracteres.`;
  return errors;
}

interface ReviewFormProps {
  gameId: number;
  title: string;
  onPublished: () => void;
}

/** Solo se ofrece si el juego está en la biblioteca; igual el servidor valida la compra. */
export function ReviewForm({ gameId, title, onPublished }: ReviewFormProps) {
  const { status: sessionStatus } = useSession();
  const library = useLibrary();
  const pathname = usePathname();
  const [published, setPublished] = useState(false);
  const ratingId = useId();
  const commentId = useId();

  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } = useForm<ReviewValues>({
    initialValues: { rating: "", comment: "" },
    validate,
    onSubmit: async (input) => {
      try {
        const comment = input.comment.trim();
        await getServices().reviews.createReview(gameId, { rating: Number(input.rating), comment: comment || null });
        setPublished(true);
        onPublished();
      } catch (caught) {
        const error = toAppError(caught);
        const fieldErrors = getFieldErrors(error);
        if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
        return { formError: getUserMessage(error) };
      }
    },
  });

  if (sessionStatus !== "authenticated") {
    return (
      <Alert
        tone="info"
        title="Inicia sesión para reseñar"
        action={
          <ButtonLink href={loginHref(pathname)} size="sm" variant="secondary">
            Iniciar sesión
          </ButtonLink>
        }
      >
        Solo quienes tienen el juego en su biblioteca pueden publicar una reseña.
      </Alert>
    );
  }

  if (published) {
    return (
      <Alert tone="success" title="Reseña publicada">
        Gracias por compartir tu opinión sobre {title}.
      </Alert>
    );
  }

  if (library.status === "loading" || library.status === "idle") {
    return <p className="text-sm text-fog-400">Comprobando si tienes este juego…</p>;
  }

  const owns = library.data?.some((item) => item.gameId === gameId) ?? false;
  if (library.status === "error" || !owns) {
    return (
      <Alert tone="info" title="Aún no puedes reseñar este juego">
        {library.status === "error"
          ? "No pudimos comprobar tu biblioteca. Vuelve a intentarlo más tarde."
          : "Las reseñas son para quienes compraron el juego y aún no está en tu biblioteca."}{" "}
        El servidor valida esta regla en cada envío.
      </Alert>
    );
  }

  const rating = Number(values.rating);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="surface flex flex-col gap-4 p-5"
      aria-labelledby={`${ratingId}-title`}
    >
      <h3 id={`${ratingId}-title`} className="text-lg font-semibold">
        Escribe tu reseña
      </h3>
      <FormError ref={formErrorRef} message={formError} title="No se publicó la reseña" />

      <fieldset
        className="flex flex-col gap-2"
        aria-describedby={errors.rating ? `${ratingId}-error` : undefined}
        aria-invalid={errors.rating ? true : undefined}
      >
        <legend className="text-sm font-medium text-fog-200">
          Puntaje
          <span className="ml-1 text-brand-300" aria-hidden="true">
            *
          </span>
        </legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className="grid size-10 cursor-pointer place-items-center rounded-lg text-fog-400 hover:text-brand-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ice-300"
            >
              <input
                type="radio"
                name="rating"
                value={String(value)}
                checked={values.rating === String(value)}
                onChange={(event) => setField("rating", event.target.value)}
                className="sr-only"
              />
              <StarIcon className={cn("size-6", value <= rating && "fill-current text-brand-300")} />
              <span className="sr-only">
                {value} {value === 1 ? "estrella" : "estrellas"}
              </span>
            </label>
          ))}
        </div>
        {errors.rating ? (
          <p id={`${ratingId}-error`} className="text-sm text-danger-300">
            {errors.rating}
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={commentId} className="text-sm font-medium text-fog-200">
          Comentario <span className="font-normal text-fog-400">(opcional)</span>
        </label>
        <textarea
          id={commentId}
          name="comment"
          rows={4}
          value={values.comment}
          onChange={(event) => setField("comment", event.target.value)}
          aria-invalid={errors.comment ? true : undefined}
          aria-describedby={`${commentId}-count${errors.comment ? ` ${commentId}-error` : ""}`}
          className={cn(inputClasses, errors.comment ? "border-danger-300/80" : "border-night-600")}
        />
        {errors.comment ? (
          <p id={`${commentId}-error`} className="text-sm text-danger-300">
            {errors.comment}
          </p>
        ) : null}
        <p id={`${commentId}-count`} className="text-xs text-fog-400">
          {values.comment.length} de {MAX_COMMENT} caracteres
        </p>
      </div>

      <Button type="submit" loading={submitting} loadingText="Publicando…" className="self-start">
        Publicar reseña
      </Button>
    </form>
  );
}
