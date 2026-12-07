import type { FieldErrors } from "@/types/auth";

/** Reglas de GameCreate del backend; el servidor igual las vuelve a validar. */

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** `max_digits=10, decimal_places=2`. */
const PRICE_PATTERN = /^\d{1,8}(\.\d{1,2})?$/;

export interface GameFormValues {
  title: string;
  slug: string;
  platform: string;
  basePrice: string;
  releaseDate: string;
  developer: string;
  publisher: string;
  description: string;
  /** Ids separados por coma: useForm solo maneja texto. */
  categoryIds: string;
  isActive: "true" | "false";
}

export interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
}

/** Igual que slugify del backend, sin tildes. */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateSlug(slug: string, max: number): string | undefined {
  const value = slug.trim();
  if (!value) return "Ingresa el slug.";
  if (value.length > max) return `Debe tener como máximo ${max} caracteres.`;
  if (!SLUG_PATTERN.test(value)) return "Usa solo minúsculas, números y guiones (por ejemplo: mi-juego).";
  return undefined;
}

function tooLong(value: string, max: number): string | undefined {
  return value.trim().length > max ? `Debe tener como máximo ${max} caracteres.` : undefined;
}

export function validateGameForm(values: GameFormValues): FieldErrors<GameFormValues> {
  const errors: FieldErrors<GameFormValues> = {};
  if (!values.title.trim()) errors.title = "Ingresa el título.";
  else errors.title = tooLong(values.title, 255);
  errors.slug = validateSlug(values.slug, 280);
  if (!values.platform.trim()) errors.platform = "Ingresa la plataforma.";
  else errors.platform = tooLong(values.platform, 100);

  const price = values.basePrice.trim();
  if (!price) errors.basePrice = "Ingresa el precio.";
  else if (!PRICE_PATTERN.test(price)) errors.basePrice = "Usa solo números, con hasta 2 decimales separados por punto.";
  else if (Number(price) <= 0) errors.basePrice = "El precio debe ser mayor que 0.";

  if (values.releaseDate && Number.isNaN(Date.parse(values.releaseDate))) {
    errors.releaseDate = "Ingresa una fecha válida.";
  }
  errors.developer = tooLong(values.developer, 255);
  errors.publisher = tooLong(values.publisher, 255);
  errors.description = tooLong(values.description, 4000);
  return errors;
}

export function validateCategoryForm(values: CategoryFormValues): FieldErrors<CategoryFormValues> {
  const errors: FieldErrors<CategoryFormValues> = {};
  if (!values.name.trim()) errors.name = "Ingresa el nombre.";
  else errors.name = tooLong(values.name, 100);
  errors.slug = validateSlug(values.slug, 120);
  errors.description = tooLong(values.description, 500);
  return errors;
}

export function validateSuspendReason(reason: string): string | undefined {
  if (!reason.trim()) return "Indica el motivo de la suspensión.";
  return tooLong(reason, 500);
}
