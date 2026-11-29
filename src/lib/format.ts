/**
 * Formato de presentación (es-CL). Solo transforma lo que entrega el servidor para mostrarlo:
 * nunca calcula precios, descuentos ni totales definitivos.
 */

const LOCALE = "es-CL";

const priceFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "CLP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** "23992.00" → "$23.992". Un valor ilegible se muestra tal cual en vez de inventar un precio. */
export function formatPrice(value: string | number): string {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return priceFormatter.format(amount);
}

const dateFormatter = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Fecha `YYYY-MM-DD` del servidor → "14 de junio de 2023". */
export function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

/**
 * El backend entrega fechas UTC sin zona ("2026-10-02T14:20:00"). Se marcan como UTC antes de
 * convertirlas a la hora local de quien navega.
 */
export function parseServerDateTime(value: string): Date {
  const hasZone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(value);
  return new Date(hasZone ? value : `${value}Z`);
}

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric" });

export function formatDateTime(value: string): string {
  const date = parseServerDateTime(value);
  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
}

/** Promedio de reseñas con un decimal: 4.333 → "4,3". */
export function formatRating(value: number): string {
  return value.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString(LOCALE)} ${count === 1 ? singular : plural}`;
}
