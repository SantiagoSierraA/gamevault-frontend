import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

interface PaginationProps {
  page: number;
  pages: number;
  /** URL de cada página (enlaces reales: se pueden abrir en otra pestaña y compartir). */
  hrefForPage: (page: number) => string;
  className?: string;
}

/** Páginas a mostrar con elipsis: 1 … 4 5 6 … 12. */
export function pageWindow(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const result: (number | "gap")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) result.push("gap");
  for (let value = start; value <= end; value += 1) result.push(value);
  if (end < pages - 1) result.push("gap");
  result.push(pages);
  return result;
}

const ITEM = "grid min-h-11 min-w-11 place-items-center rounded-xl px-3 text-sm font-semibold transition-colors";

export function Pagination({ page, pages, hrefForPage, className }: PaginationProps) {
  if (pages <= 1) return null;
  const hasPrev = page > 1;
  const hasNext = page < pages;

  return (
    <nav aria-label="Paginación" className={cn("flex justify-center", className)}>
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {hasPrev ? (
            <Link href={hrefForPage(page - 1)} className={cn(ITEM, "text-fog-200 hover:bg-night-700")} aria-label="Página anterior">
              <ChevronLeftIcon />
            </Link>
          ) : (
            <span className={cn(ITEM, "text-night-500")} aria-hidden="true">
              <ChevronLeftIcon />
            </span>
          )}
        </li>
        {pageWindow(page, pages).map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-fog-400">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefForPage(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Página ${item}`}
                className={cn(
                  ITEM,
                  item === page
                    ? "bg-volt-600 text-white"
                    : "border border-night-600 text-fog-200 hover:border-pulse-400/60 hover:bg-night-750",
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
        <li>
          {hasNext ? (
            <Link href={hrefForPage(page + 1)} className={cn(ITEM, "text-fog-200 hover:bg-night-700")} aria-label="Página siguiente">
              <ChevronRightIcon />
            </Link>
          ) : (
            <span className={cn(ITEM, "text-night-500")} aria-hidden="true">
              <ChevronRightIcon />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
