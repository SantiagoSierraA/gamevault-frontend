"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { SessionControls } from "@/components/auth/SessionControls";
import { CartLink } from "@/components/cart/CartLink";
import { Logo } from "@/components/layout/Logo";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { isActivePath, STORE_NAV, visibleNavItems } from "@/lib/navigation";

/**
 * Versión estática de la cabecera mientras se resuelve la ruta actual (rutas dinámicas como
 * /juegos/[id] no conocen su pathname al prerenderizar). Mantiene la altura para no desplazar.
 */
export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-night-600/60 bg-night-900/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
      </div>
    </header>
  );
}

/** Cabecera de la tienda con navegación por rol y menú móvil accesible. */
export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const items = visibleNavItems(STORE_NAV, user?.role ?? null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-night-600/60 bg-night-900/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Navegación principal" className="ml-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active ? "text-fog-50" : "text-fog-300 hover:text-fog-50",
                      active &&
                        "after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-volt-400 after:to-pulse-400",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <CartLink />
          <div className="hidden md:block">
            <SessionControls />
          </div>
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-xl text-fog-200 hover:bg-night-700 md:hidden"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      <div
        id={menuId}
        hidden={!menuOpen}
        className="border-t border-night-600/60 bg-night-850 px-4 pb-5 pt-3 md:hidden"
      >
        <nav aria-label="Navegación principal (móvil)">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-3 text-base font-medium",
                      active ? "bg-night-700 text-fog-50" : "text-fog-300 hover:bg-night-750",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-4 border-t border-night-600/60 pt-4">
          <SessionControls layout="stacked" onNavigate={closeMenu} />
        </div>
      </div>
    </header>
  );
}
