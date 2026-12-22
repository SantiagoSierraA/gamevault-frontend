import type { Category, GameImage } from "@/types/catalog";

/**
 * Catálogo de demostración del modo mock. Títulos, categorías y precios replican el seed del
 * backend (app/seeders/data.py) para que ambos modos se vean coherentes. Las imágenes son
 * fotos de Unsplash (Licencia Unsplash) servidas desde /public/mock; ver public/mock/CREDITOS.md.
 */

export const MOCK_CATEGORIES: MockCategoryRecord[] = [
  { id: 1, name: "Accion", slug: "accion", description: "Combate, reflejos y adrenalina." },
  { id: 2, name: "Aventura", slug: "aventura", description: "Exploracion y narrativa." },
  { id: 3, name: "RPG", slug: "rpg", description: "Progresion de personaje y decisiones." },
  { id: 4, name: "Estrategia", slug: "estrategia", description: "Planificacion y gestion de recursos." },
  { id: 5, name: "Deportes", slug: "deportes", description: "Simuladores deportivos." },
  { id: 6, name: "Carreras", slug: "carreras", description: "Velocidad y competicion." },
  { id: 7, name: "Simulacion", slug: "simulacion", description: "Sistemas realistas de gestion." },
  { id: 8, name: "Terror", slug: "terror", description: "Suspenso y sobrevivencia." },
  { id: 9, name: "Plataformas", slug: "plataformas", description: "Saltos y precision." },
  { id: 10, name: "Mundo Abierto", slug: "mundo-abierto", description: "Exploracion libre a gran escala." },
];

export interface MockGameRecord {
  id: number;
  title: string;
  slug: string;
  description: string;
  developer: string;
  publisher: string;
  platform: string;
  releaseDate: string;
  /** String decimal, igual que el backend. */
  basePrice: string;
  categories: string[];
  isActive: boolean;
  /** Unidades vendidas: alimenta el orden por popularidad. */
  salesCount: number;
  /** Cantidad de capturas además de la portada. */
  screenshots: number;
  deletedAt?: string | null;
  /** Se fija al administrar sus imágenes; mientras, se usan las ilustraciones de /public/mock. */
  images?: GameImage[];
  createdAt?: string;
  updatedAt?: string;
}

export type MockCategoryRecord = Category & { deletedAt?: string | null };

export const MOCK_GAMES: MockGameRecord[] = [
  {
    id: 1,
    title: "Crimson Vanguard",
    slug: "crimson-vanguard",
    description: "Shooter tactico cooperativo ambientado en una guerra futurista.",
    developer: "Nightshade Studios",
    publisher: "Vanguard Interactive",
    platform: "PC",
    releaseDate: "2023-06-14",
    basePrice: "29990.00",
    categories: ["accion", "estrategia"],
    isActive: true,
    salesCount: 42,
    screenshots: 2,
  },
  {
    id: 2,
    title: "Silver Horizon",
    slug: "silver-horizon",
    description: "Aventura de exploracion en un archipielago a la deriva.",
    developer: "Driftwood Games",
    publisher: "Horizon Media",
    platform: "PlayStation 5",
    releaseDate: "2022-11-03",
    basePrice: "39990.00",
    categories: ["aventura", "mundo-abierto"],
    isActive: true,
    salesCount: 18,
    screenshots: 2,
  },
  {
    id: 3,
    title: "Glass Kingdom",
    slug: "glass-kingdom",
    description: "RPG por turnos en un reino fracturado de cristal.",
    developer: "Prism Forge",
    publisher: "Prism Forge",
    platform: "Nintendo Switch",
    releaseDate: "2024-02-20",
    basePrice: "34990.00",
    categories: ["rpg", "aventura"],
    isActive: true,
    salesCount: 27,
    screenshots: 2,
  },
  {
    id: 4,
    title: "Frostwood Tales",
    slug: "frostwood-tales",
    description: "RPG de supervivencia en un bosque eternamente nevado.",
    developer: "Pale Lantern",
    publisher: "Pale Lantern",
    platform: "PC",
    releaseDate: "2021-10-12",
    basePrice: "24990.00",
    categories: ["rpg", "terror"],
    isActive: true,
    salesCount: 15,
    screenshots: 2,
  },
  {
    id: 5,
    title: "Iron Circuit",
    slug: "iron-circuit",
    description: "Carreras arcade con vehiculos modificables.",
    developer: "Redline Works",
    publisher: "Vanguard Interactive",
    platform: "Xbox Series X",
    releaseDate: "2023-08-01",
    basePrice: "27990.00",
    categories: ["carreras"],
    isActive: true,
    salesCount: 21,
    screenshots: 2,
  },
  {
    id: 6,
    title: "Nightfall Drift",
    slug: "nightfall-drift",
    description: "Terror episodico en un pueblo costero abandonado.",
    developer: "Pale Lantern",
    publisher: "Horizon Media",
    platform: "PC",
    releaseDate: "2022-09-30",
    basePrice: "19990.00",
    categories: ["terror", "aventura"],
    isActive: true,
    salesCount: 9,
    screenshots: 2,
  },
  {
    id: 7,
    title: "Solar Reign",
    slug: "solar-reign",
    description: "Estrategia por turnos de conquista interplanetaria.",
    developer: "Ecliptic Studio",
    publisher: "Ecliptic Studio",
    platform: "PlayStation 5",
    releaseDate: "2023-03-17",
    basePrice: "44990.00",
    categories: ["estrategia"],
    isActive: true,
    salesCount: 12,
    screenshots: 2,
  },
  {
    id: 8,
    title: "Emberlight Saga",
    slug: "emberlight-saga",
    description: "RPG tactico con un elenco de heroes elementales.",
    developer: "Prism Forge",
    publisher: "Prism Forge",
    platform: "Nintendo Switch",
    releaseDate: "2021-05-06",
    basePrice: "32990.00",
    categories: ["rpg"],
    isActive: true,
    salesCount: 6,
    screenshots: 2,
  },
  {
    id: 9,
    title: "Velocity Nexus",
    slug: "velocity-nexus",
    description: "Carreras futuristas de gran velocidad con combate.",
    developer: "Redline Works",
    publisher: "Redline Works",
    platform: "PC",
    releaseDate: "2024-01-09",
    basePrice: "29990.00",
    categories: ["carreras", "accion"],
    isActive: true,
    salesCount: 30,
    screenshots: 2,
  },
  {
    id: 10,
    title: "Shattered Aegis",
    slug: "shattered-aegis",
    description: "Accion RPG de mazmorras generadas proceduralmente.",
    developer: "Nightshade Studios",
    publisher: "Vanguard Interactive",
    platform: "Xbox Series X",
    releaseDate: "2022-07-22",
    basePrice: "37990.00",
    categories: ["accion", "rpg"],
    isActive: true,
    salesCount: 24,
    screenshots: 2,
  },
  {
    id: 11,
    title: "Moonlit Harbor",
    slug: "moonlit-harbor",
    description: "Simulador de vida en un pueblo pesquero costero.",
    developer: "Driftwood Games",
    publisher: "Horizon Media",
    platform: "PC",
    releaseDate: "2023-12-05",
    basePrice: "22990.00",
    categories: ["aventura", "simulacion"],
    isActive: true,
    salesCount: 14,
    screenshots: 2,
  },
  {
    id: 12,
    title: "Copper Skies",
    slug: "copper-skies",
    description: "Plataformas de precision con mecanicas de vuelo.",
    developer: "Featherline",
    publisher: "Featherline",
    platform: "PlayStation 5",
    releaseDate: "2022-04-14",
    basePrice: "17990.00",
    categories: ["plataformas"],
    isActive: true,
    salesCount: 11,
    screenshots: 2,
  },
];

/**
 * Ofertas con ventana relativa a "ahora" (como el seed del backend): 3 vigentes, 1 vencida y
 * 1 futura. Solo las vigentes alteran el precio final.
 */
export interface MockOfferRecord {
  gameSlug: string;
  discountPercent: number;
  startsOffsetDays: number;
  endsOffsetDays: number;
}

export const MOCK_OFFERS: MockOfferRecord[] = [
  { gameSlug: "crimson-vanguard", discountPercent: 20, startsOffsetDays: -1, endsOffsetDays: 7 },
  { gameSlug: "iron-circuit", discountPercent: 25, startsOffsetDays: -3, endsOffsetDays: 10 },
  { gameSlug: "nightfall-drift", discountPercent: 40, startsOffsetDays: -2, endsOffsetDays: 5 },
  { gameSlug: "silver-horizon", discountPercent: 15, startsOffsetDays: -30, endsOffsetDays: -15 },
  { gameSlug: "glass-kingdom", discountPercent: 30, startsOffsetDays: 10, endsOffsetDays: 20 },
];

export interface MockReviewRecord {
  id: number;
  gameSlug: string;
  authorName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  /** Para aplicar "una reseña por juego". */
  userId?: number;
}

export const MOCK_REVIEWS: MockReviewRecord[] = [
  {
    id: 1,
    gameSlug: "crimson-vanguard",
    authorName: "Maria Torres",
    userId: 2,
    rating: 5,
    comment: "Excelente cooperativo, muy recomendado.",
    createdAt: "2026-10-02T14:20:00",
  },
  {
    id: 2,
    gameSlug: "crimson-vanguard",
    authorName: "Juan Perez",
    rating: 3,
    comment: "Divertido pero con problemas de conexion.",
    createdAt: "2026-10-05T21:03:00",
  },
  {
    id: 3,
    gameSlug: "crimson-vanguard",
    authorName: "Camila Rojas",
    rating: 4,
    comment: "Las misiones en equipo son lo mejor. Faltan mapas.",
    createdAt: "2026-10-11T09:45:00",
  },
  {
    id: 4,
    gameSlug: "glass-kingdom",
    authorName: "Maria Torres",
    userId: 2,
    rating: 4,
    comment: "Buena historia, algo corto.",
    createdAt: "2026-09-18T18:30:00",
  },
  {
    id: 5,
    gameSlug: "frostwood-tales",
    authorName: "Juan Perez",
    rating: 5,
    comment: "La ambientacion nevada es preciosa y la supervivencia tiene buen ritmo.",
    createdAt: "2026-08-27T12:10:00",
  },
  {
    id: 6,
    gameSlug: "shattered-aegis",
    authorName: "Diego Soto",
    rating: 4,
    comment: "Cada partida es distinta. Muy rejugable.",
    createdAt: "2026-09-30T23:55:00",
  },
  {
    id: 7,
    gameSlug: "velocity-nexus",
    authorName: "Camila Rojas",
    rating: 2,
    comment: "Rapido, pero el combate se siente injusto.",
    createdAt: "2026-10-20T16:00:00",
  },
  {
    id: 8,
    gameSlug: "moonlit-harbor",
    authorName: "Diego Soto",
    rating: 5,
    comment: null,
    createdAt: "2026-11-02T10:15:00",
  },
];
