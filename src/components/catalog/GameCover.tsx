"use client";

import { useState } from "react";
import { ImageIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

interface GameCoverProps {
  src: string | null;
  /** Texto alternativo; usa "" solo si la imagen es decorativa y el título ya está al lado. */
  alt: string;
  className?: string;
  /** Carga prioritaria (imágenes visibles al abrir la página). */
  priority?: boolean;
}

/**
 * Imagen del catálogo con respaldo accesible si falta o no carga. Las URLs vienen del backend
 * (Cloudinary, /media del modo desarrollo o placehold.co del seed), cuyos dominios no se conocen
 * al compilar; por eso se usa <img> y no next/image con remotePatterns.
 */
export function GameCover({ src, alt, className, priority }: GameCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = !src || failedSrc === src;

  if (showFallback) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "grid place-items-center bg-gradient-to-br from-night-700 via-night-800 to-volt-800/40 text-fog-400",
          className,
        )}
      >
        <ImageIcon className="size-8" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- dominios de imagen definidos por el backend en tiempo de ejecución
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
}
