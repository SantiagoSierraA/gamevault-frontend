import { getClassification } from "@/lib/classifications";
import { cn } from "@/lib/cn";

export const CLASSIFICATION_TONES: Record<string, string> = {
  TE: "border-success-500/50 text-success-300",
  "+14": "border-warning-500/50 text-warning-300",
  "+18": "border-danger-500/50 text-danger-300",
};

/** Clasificación por edad (dato local de la interfaz; el backend no la provee). */
export function ClassificationBadge({ slug, className }: { slug: string; className?: string }) {
  const classification = getClassification(slug);
  if (!classification) return null;
  return (
    <span
      title={`${classification.label}: ${classification.description}`}
      className={cn(
        "inline-flex items-center rounded-md border bg-night-900/80 px-1.5 py-0.5 text-xs font-bold",
        CLASSIFICATION_TONES[classification.code],
        className,
      )}
    >
      <span className="sr-only">Clasificación: </span>
      {classification.code}
      <span className="sr-only">{` (${classification.label})`}</span>
    </span>
  );
}
