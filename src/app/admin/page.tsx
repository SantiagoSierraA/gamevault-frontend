import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/States";
import { ShieldIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Administración" };

/**
 * Punto de entrada del área administrativa. El dashboard y la gestión del catálogo
 * corresponden al Módulo 5; aquí solo se verifica la navegación por rol (Módulo 1).
 */
export default function AdminHomePage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-volt-300">Panel de administración</p>
        <h1 className="text-3xl font-bold">Administración</h1>
      </header>
      <EmptyState
        icon={<ShieldIcon className="size-7 text-volt-300" />}
        title="Acceso de administrador confirmado"
        description="El panel con la gestión del catálogo, usuarios y estadísticas se incorporará en el módulo de administración."
      />
    </div>
  );
}
