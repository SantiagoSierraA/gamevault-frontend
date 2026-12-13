import { StarIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatRating } from "@/lib/format";

interface RatingStarsProps {
  /** Puntaje 1–5 (puede tener decimales si es un promedio). */
  value: number;
  className?: string;
  starClassName?: string;
}

/** Estrellas visuales con su equivalente textual para lectores de pantalla. */
export function RatingStars({ value, className, starClassName = "size-4" }: RatingStarsProps) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-warning-300", className)}>
      <span className="sr-only">{`${formatRating(value)} de 5 estrellas`}</span>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon key={star} filled={star <= rounded} className={cn(starClassName, star > rounded && "text-night-500")} />
      ))}
    </span>
  );
}
