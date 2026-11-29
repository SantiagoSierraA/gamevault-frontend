"use client";

import { useState } from "react";
import { GameCover } from "@/components/catalog/GameCover";
import { cn } from "@/lib/cn";
import type { GameImage } from "@/types/catalog";

interface GameGalleryProps {
  title: string;
  images: GameImage[];
}

/** Galería del detalle: imagen principal y miniaturas operables con teclado. */
export function GameGallery({ title, images }: GameGalleryProps) {
  const ordered = [...images].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder);
  const [selectedId, setSelectedId] = useState<number | null>(ordered[0]?.id ?? null);
  const selectedIndex = Math.max(
    0,
    ordered.findIndex((image) => image.id === selectedId),
  );
  const selected = ordered[selectedIndex];
  const altFor = (index: number) =>
    ordered[index]?.isCover ? `Portada de ${title}` : `Imagen ${index + 1} de ${ordered.length} de ${title}`;

  return (
    <section aria-label={`Imágenes de ${title}`} className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-night-600/70 bg-night-950">
        <GameCover
          key={selected?.id ?? "empty"}
          src={selected?.url ?? null}
          alt={selected ? altFor(selectedIndex) : `${title} no tiene imágenes disponibles`}
          priority
          className="aspect-video w-full object-contain"
        />
      </div>
      {ordered.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Miniaturas">
          {ordered.map((image, index) => {
            const active = image.id === selected?.id;
            return (
              <li key={image.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedId(image.id)}
                  aria-pressed={active}
                  aria-label={`Ver ${altFor(index).charAt(0).toLowerCase()}${altFor(index).slice(1)}`}
                  className={cn(
                    "block overflow-hidden rounded-xl border-2 transition-colors",
                    active ? "border-pulse-300" : "border-transparent opacity-75 hover:opacity-100",
                  )}
                >
                  <GameCover src={image.url} alt="" className="h-16 w-24 sm:h-20 sm:w-32" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
