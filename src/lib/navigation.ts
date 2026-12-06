import type { UserRole } from "@/types/auth";

/**
 * Navegación principal por rol. Ocultar un enlace solo mejora la experiencia: la autorización
 * de cada operación la decide el backend (401/403).
 */
export interface NavItem {
  href: string;
  label: string;
  /** Quién ve el enlace: "all" = cualquiera, "guest" = sin sesión, o roles concretos. */
  audience: "all" | "guest" | UserRole[];
}

export const STORE_NAV: NavItem[] = [
  { href: "/", label: "Inicio", audience: "all" },
  { href: "/catalogo", label: "Catálogo", audience: "all" },
  { href: "/biblioteca", label: "Biblioteca", audience: ["user", "admin"] },
  { href: "/deseados", label: "Deseados", audience: ["user", "admin"] },
  { href: "/compras", label: "Mis compras", audience: ["user", "admin"] },
  { href: "/admin", label: "Administración", audience: ["admin"] },
];

/** El área admin ya exige el rol: aquí todos los enlaces son para admin. */
export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Panel", audience: ["admin"] },
  { href: "/admin/juegos", label: "Juegos", audience: ["admin"] },
  { href: "/admin/categorias", label: "Categorías", audience: ["admin"] },
  { href: "/admin/clasificaciones", label: "Clasificaciones", audience: ["admin"] },
  { href: "/admin/usuarios", label: "Usuarios", audience: ["admin"] },
  { href: "/admin/estadisticas", label: "Estadísticas", audience: ["admin"] },
];

export function visibleNavItems(items: NavItem[], role: UserRole | null): NavItem[] {
  return items.filter((item) => {
    if (item.audience === "all") return true;
    if (item.audience === "guest") return role === null;
    return role !== null && item.audience.includes(role);
  });
}

export function isActivePath(pathname: string, href: string): boolean {
  // Las portadas de cada área no se marcan en sus subpáginas.
  if (href === "/" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Ruta de login que vuelve a la página actual tras iniciar sesión. */
export function loginHref(returnTo?: string | null): string {
  if (!returnTo || returnTo === "/" || returnTo.startsWith("/login")) return "/login";
  return `/login?next=${encodeURIComponent(returnTo)}`;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  user: "Usuario",
};

/** Detalle de un pedido (el segmento lleva el order_code). */
export function orderHref(orderCode: string): string {
  return `/compras/${encodeURIComponent(orderCode)}`;
}

/** Destino por defecto después de iniciar sesión, según el rol. */
export function homeForRole(role: UserRole): string {
  return role === "admin" ? "/admin" : "/";
}
