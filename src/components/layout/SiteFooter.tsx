import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-night-600/60 bg-night-950/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div className="flex max-w-sm flex-col gap-3">
          <Logo size="lg" />
          <p className="text-sm text-fog-400">
            Tu bóveda de videojuegos. Proyecto académico del curso Introducción al Desarrollo Web y
            Móvil — Universidad Católica del Norte.
          </p>
        </div>
        <nav aria-label="Enlaces del pie de página">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
            <li>
              <Link href="/" className="text-fog-300 hover:text-fog-50">
                Inicio
              </Link>
            </li>
            <li>
              <Link href="/catalogo" className="text-fog-300 hover:text-fog-50">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/login" className="text-fog-300 hover:text-fog-50">
                Iniciar sesión
              </Link>
            </li>
            <li>
              <Link href="/registro" className="text-fog-300 hover:text-fog-50">
                Crear cuenta
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-night-600/40 py-4 text-center text-xs text-fog-400">
        © 2026 GameVault UCN · Compras simuladas: no se procesan pagos reales.
      </p>
    </footer>
  );
}
