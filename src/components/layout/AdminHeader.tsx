"use client";

import Link from "next/link";
import { SessionControls } from "@/components/auth/SessionControls";
import { Logo } from "@/components/layout/Logo";

/** Barra superior del área administrativa: identidad propia, mismos patrones que la tienda. */
export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-500/30 bg-night-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo href="/admin" tag="Admin" />
        <nav aria-label="Navegación de administración" className="ml-4 hidden sm:block">
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-medium text-fog-300 hover:text-fog-50">
            ← Volver a la tienda
          </Link>
        </nav>
        <div className="ml-auto">
          <SessionControls />
        </div>
      </div>
    </header>
  );
}
