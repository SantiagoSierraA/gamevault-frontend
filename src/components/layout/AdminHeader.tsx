"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { SessionControls } from "@/components/auth/SessionControls";
import { Logo } from "@/components/layout/Logo";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { ADMIN_NAV, isActivePath } from "@/lib/navigation";

/** Mientras se resuelve la ruta en /admin/juegos/[id]; mantiene la altura. */
export function AdminHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-500/30 bg-night-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo href="/admin" tag="Admin" />
      </div>
    </header>
  );
}

/** Seis secciones no caben junto a la sesión antes de 1280 px: bajo eso se usa el menú. */
export function AdminHeader() {
  const pathname = usePathname();
  const { user } = useSession();
  // Sin rol admin solo se ofrece volver a la tienda; la página igual responde 403.
  const nav = user?.role === "admin" ? ADMIN_NAV : [];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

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
    <header className="sticky top-0 z-40 border-b border-brand-500/30 bg-night-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo href="/admin" tag="Admin" />

        {nav.length > 0 && (
          <nav aria-label="Navegación de administración" className="ml-2 hidden xl:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                        active ? "text-fog-50" : "text-fog-300 hover:text-fog-50",
                        active &&
                          "after:absolute after:inset-x-2.5 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-brand-400",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="ml-auto hidden items-center gap-2 xl:flex">
          <Link href="/" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-fog-300 hover:text-fog-50">
            Ir a la tienda
          </Link>
          <SessionControls />
        </div>

        <button
          type="button"
          className="ml-auto grid size-11 place-items-center rounded-xl text-fog-200 hover:bg-night-700 xl:hidden"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      <div id={menuId} hidden={!menuOpen} className="border-t border-night-600/60 bg-night-850 px-4 pb-5 pt-3 xl:hidden">
        <nav aria-label="Navegación de administración (móvil)">
          <ul className="flex flex-col gap-1">
            {[...nav, { href: "/", label: "Ir a la tienda" }].map((item) => {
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
