import type { Classification } from "@/types/catalog";

/**
 * Clasificaciones por edad. El backend NO modela clasificaciones ni expone un endpoint para
 * ellas, así que son constantes locales y compartidas de la interfaz (decisión del equipo).
 * Se muestran como dato referencial; los juegos sin asignación no muestran clasificación.
 */
export const CLASSIFICATIONS: Classification[] = [
  { code: "TE", label: "Todo espectador", description: "Apto para todo público." },
  { code: "+14", label: "Mayores de 14", description: "Violencia moderada o temas que requieren criterio." },
  { code: "+18", label: "Mayores de 18", description: "Violencia intensa o contenido solo para adultos." },
];

/** Asignación local por slug (coincide con los juegos del seed del backend). */
const BY_SLUG: Record<string, Classification["code"]> = {
  "crimson-vanguard": "+14",
  "silver-horizon": "TE",
  "glass-kingdom": "TE",
  "frostwood-tales": "+14",
  "iron-circuit": "TE",
  "nightfall-drift": "+18",
  "solar-reign": "TE",
  "emberlight-saga": "TE",
  "velocity-nexus": "+14",
  "shattered-aegis": "+14",
  "moonlit-harbor": "TE",
  "copper-skies": "TE",
  wraithbound: "+18",
  "sundial-chronicles": "+14",
  "granite-frontier": "TE",
  "echo-valley": "+14",
  "neon-vertex": "+18",
  "timberland-rally": "TE",
  "obsidian-court": "+14",
  "pixel-meadow": "TE",
};

export function getClassification(slug: string): Classification | null {
  const code = BY_SLUG[slug];
  return CLASSIFICATIONS.find((item) => item.code === code) ?? null;
}

export function slugsWithClassification(code: Classification["code"]): string[] {
  return Object.keys(BY_SLUG).filter((slug) => BY_SLUG[slug] === code);
}
