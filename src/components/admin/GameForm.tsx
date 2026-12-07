"use client";

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { inputClasses, TextField } from "@/components/ui/TextField";
import { useForm } from "@/hooks/use-form";
import { validateGameForm, slugify, type GameFormValues } from "@/lib/admin-validators";
import { cn } from "@/lib/cn";
import { getFieldErrors, getUserMessage, toAppError } from "@/lib/errors";
import type { AdminCategory, AdminGameDetail, AdminGameInput } from "@/types/admin";

const SERVER_FIELDS: Record<string, keyof GameFormValues> = {
  title: "title",
  slug: "slug",
  platform: "platform",
  base_price: "basePrice",
  release_date: "releaseDate",
  developer: "developer",
  publisher: "publisher",
  description: "description",
  category_ids: "categoryIds",
};

export function gameToFormValues(game: AdminGameDetail | null): GameFormValues {
  return {
    title: game?.title ?? "",
    slug: game?.slug ?? "",
    platform: game?.platform ?? "",
    basePrice: game ? String(Number(game.basePrice)) : "",
    releaseDate: game?.releaseDate ?? "",
    developer: game?.developer ?? "",
    publisher: game?.publisher ?? "",
    description: game?.description ?? "",
    categoryIds: game ? game.categories.map((category) => category.id).join(",") : "",
    isActive: game && !game.isActive ? "false" : "true",
  };
}

function toInput(values: GameFormValues): AdminGameInput {
  const optional = (value: string) => value.trim() || null;
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    platform: values.platform.trim(),
    basePrice: values.basePrice.trim(),
    releaseDate: values.releaseDate || null,
    developer: optional(values.developer),
    publisher: optional(values.publisher),
    description: optional(values.description),
    categoryIds: values.categoryIds ? values.categoryIds.split(",").map(Number) : [],
  };
}

interface GameFormProps {
  game: AdminGameDetail | null;
  categories: AdminCategory[];
  /** Con `isActive` solo al editar: al crear el backend lo deja activo. */
  onSave: (input: AdminGameInput & { isActive?: boolean }) => Promise<void>;
  submitLabel: string;
}

export function GameForm({ game, categories, onSave, submitLabel }: GameFormProps) {
  const categoriesId = useId();
  const editing = game !== null;
  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } = useForm<GameFormValues>({
    initialValues: gameToFormValues(game),
    validate: validateGameForm,
    onSubmit: async (input) => {
      try {
        await onSave(editing ? { ...toInput(input), isActive: input.isActive === "true" } : toInput(input));
      } catch (caught) {
        const error = toAppError(caught);
        const fieldErrors: Partial<Record<keyof GameFormValues, string>> = {};
        for (const [field, message] of Object.entries(getFieldErrors(error))) {
          const key = SERVER_FIELDS[field];
          if (key) fieldErrors[key] = message;
        }
        // El slug repetido llega como 422 sin detalle de campo.
        if (error.status === 422 && /slug/i.test(error.message)) fieldErrors.slug = error.message;
        if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
        return { formError: getUserMessage(error) };
      }
    },
  });

  const selected = new Set(values.categoryIds ? values.categoryIds.split(",").map(Number) : []);
  // Una categoría eliminada solo se muestra si el juego ya la tiene.
  const options = categories.filter((category) => !category.deletedAt || selected.has(category.id));

  const toggleCategory = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setField("categoryIds", [...next].sort((a, b) => a - b).join(","));
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="surface flex flex-col gap-5 p-5 sm:p-6">
      <FormError ref={formErrorRef} message={formError} title="No se guardó el juego" />

      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          label="Título"
          name="title"
          required
          value={values.title}
          error={errors.title}
          onChange={(event) => setField("title", event.target.value)}
          onBlur={() => {
            if (!editing && !values.slug) setField("slug", slugify(values.title));
          }}
        />
        <TextField
          label="Slug"
          name="slug"
          required
          value={values.slug}
          error={errors.slug}
          hint="Identifica al juego en la URL. Solo minúsculas, números y guiones."
          onChange={(event) => setField("slug", event.target.value)}
        />
        <TextField
          label="Plataforma"
          name="platform"
          required
          value={values.platform}
          error={errors.platform}
          onChange={(event) => setField("platform", event.target.value)}
        />
        <TextField
          label="Precio base (CLP)"
          name="basePrice"
          required
          inputMode="decimal"
          value={values.basePrice}
          error={errors.basePrice}
          hint="Mayor que 0. Las ofertas las aplica el servidor."
          onChange={(event) => setField("basePrice", event.target.value)}
        />
        <TextField
          label="Fecha de lanzamiento"
          name="releaseDate"
          type="date"
          value={values.releaseDate}
          error={errors.releaseDate}
          onChange={(event) => setField("releaseDate", event.target.value)}
        />
        <TextField
          label="Desarrolladora"
          name="developer"
          value={values.developer}
          error={errors.developer}
          onChange={(event) => setField("developer", event.target.value)}
        />
        <TextField
          label="Editora"
          name="publisher"
          value={values.publisher}
          error={errors.publisher}
          onChange={(event) => setField("publisher", event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${categoriesId}-description`} className="text-sm font-medium text-fog-200">
          Descripción
        </label>
        <textarea
          id={`${categoriesId}-description`}
          name="description"
          rows={5}
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? `${categoriesId}-description-error` : undefined}
          className={cn(inputClasses, errors.description ? "border-danger-300/80" : "border-night-600")}
        />
        {errors.description ? (
          <p id={`${categoriesId}-description-error`} className="text-sm text-danger-300">
            {errors.description}
          </p>
        ) : null}
      </div>

      <fieldset className="flex flex-col gap-2" aria-describedby={errors.categoryIds ? `${categoriesId}-error` : undefined}>
        <legend className="mb-1 text-sm font-medium text-fog-200">Categorías</legend>
        {options.length === 0 ? (
          <p className="text-sm text-fog-400">No hay categorías creadas.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {options.map((category) => (
              <label
                key={category.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-night-600 px-3 py-2 text-sm text-fog-200 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-500/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ice-300"
              >
                <input
                  type="checkbox"
                  name="categoryIds"
                  checked={selected.has(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="size-4 accent-brand-500"
                />
                {category.name}
                {category.deletedAt ? <span className="text-xs text-warning-300">(eliminada)</span> : null}
              </label>
            ))}
          </div>
        )}
        {errors.categoryIds ? (
          <p id={`${categoriesId}-error`} className="text-sm text-danger-300">
            {errors.categoryIds}
          </p>
        ) : null}
      </fieldset>

      {editing ? (
        <label className="flex items-center gap-3 text-sm text-fog-200">
          <input
            type="checkbox"
            name="isActive"
            checked={values.isActive === "true"}
            onChange={(event) => setField("isActive", event.target.checked ? "true" : "false")}
            className="size-4 accent-brand-500"
          />
          Visible en la tienda (activo)
        </label>
      ) : null}

      <Button type="submit" loading={submitting} loadingText="Guardando…" className="self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
