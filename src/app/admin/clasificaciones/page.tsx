import type { Metadata } from "next";
import { CLASSIFICATION_TONES } from "@/components/catalog/ClassificationBadge";
import { Alert } from "@/components/ui/Alert";
import { CLASSIFICATIONS, slugsWithClassification } from "@/lib/classifications";
import { cn } from "@/lib/cn";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = { title: "Clasificaciones · Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function AdminClassificationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Clasificaciones</h1>
        <p className="text-fog-300">Clasificaciones por edad que muestra la tienda.</p>
      </header>
      <Alert tone="info" title="Solo consulta">
        El backend no modela clasificaciones ni tiene endpoints para ellas, así que no se pueden crear ni
        editar desde aquí. Son constantes de la interfaz asignadas a los juegos del catálogo base.
      </Alert>
      <ul className="grid gap-4 md:grid-cols-3">
        {CLASSIFICATIONS.map((classification) => {
          const slugs = slugsWithClassification(classification.code);
          return (
            <li key={classification.code} className="surface flex flex-col gap-3 p-5">
              <span
                className={cn(
                  "self-start rounded-md border bg-night-900/80 px-2 py-0.5 text-sm font-bold",
                  CLASSIFICATION_TONES[classification.code],
                )}
              >
                {classification.code}
              </span>
              <h2 className="text-lg">{classification.label}</h2>
              <p className="text-sm text-fog-300">{classification.description}</p>
              <p className="text-sm text-fog-400">Asignada a {pluralize(slugs.length, "juego", "juegos")}.</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
