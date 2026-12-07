"use client";

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { inputClasses, TextField } from "@/components/ui/TextField";
import { useForm } from "@/hooks/use-form";
import { slugify, validateCategoryForm, type CategoryFormValues } from "@/lib/admin-validators";
import { cn } from "@/lib/cn";
import { getFieldErrors, getUserMessage, toAppError } from "@/lib/errors";
import type { AdminCategory, CategoryInput } from "@/types/admin";

interface CategoryFormProps {
  category: AdminCategory | null;
  onSave: (input: CategoryInput) => Promise<void>;
  onCancel?: () => void;
}

export function CategoryForm({ category, onSave, onCancel }: CategoryFormProps) {
  const descriptionId = useId();
  const editing = category !== null;
  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } =
    useForm<CategoryFormValues>({
      initialValues: {
        name: category?.name ?? "",
        slug: category?.slug ?? "",
        description: category?.description ?? "",
      },
      validate: validateCategoryForm,
      onSubmit: async (input) => {
        try {
          await onSave({
            name: input.name.trim(),
            slug: input.slug.trim(),
            description: input.description.trim() || null,
          });
        } catch (caught) {
          const error = toAppError(caught);
          const fieldErrors: Partial<Record<keyof CategoryFormValues, string>> = {};
          for (const [field, message] of Object.entries(getFieldErrors(error))) {
            if (field === "name" || field === "slug" || field === "description") fieldErrors[field] = message;
          }
          // Los duplicados llegan como 422 sin detalle de campo.
          if (error.status === 422 && /slug/i.test(error.message)) fieldErrors.slug = error.message;
          else if (error.status === 422 && /nombre/i.test(error.message)) fieldErrors.name = error.message;
          if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
          return { formError: getUserMessage(error) };
        }
      },
    });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="surface flex flex-col gap-4 p-5">
      <h2 className="text-xl">{editing ? `Editar ${category.name}` : "Nueva categoría"}</h2>
      <FormError ref={formErrorRef} message={formError} title="No se guardó la categoría" />
      <TextField
        label="Nombre"
        name="name"
        required
        // En pantallas angostas el formulario queda bajo la lista: al editar se lleva el foco ahí.
        autoFocus={editing}
        value={values.name}
        error={errors.name}
        onChange={(event) => setField("name", event.target.value)}
        onBlur={() => {
          if (!editing && !values.slug) setField("slug", slugify(values.name));
        }}
      />
      <TextField
        label="Slug"
        name="slug"
        required
        value={values.slug}
        error={errors.slug}
        hint="Solo minúsculas, números y guiones."
        onChange={(event) => setField("slug", event.target.value)}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={descriptionId} className="text-sm font-medium text-fog-200">
          Descripción
        </label>
        <textarea
          id={descriptionId}
          name="description"
          rows={3}
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          className={cn(inputClasses, errors.description ? "border-danger-300/80" : "border-night-600")}
        />
        {errors.description ? (
          <p id={`${descriptionId}-error`} className="text-sm text-danger-300">
            {errors.description}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={submitting} loadingText="Guardando…">
          {editing ? "Guardar cambios" : "Crear categoría"}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
