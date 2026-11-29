import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <main id="contenido" className="vault-grid flex flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <Logo />
      <p className="font-display text-7xl font-bold text-volt-300">404</p>
      <h1 className="text-2xl font-bold">Esta sala de la bóveda está vacía</h1>
      <p className="max-w-md text-fog-300">
        La página que buscas no existe o cambió de lugar. Revisa la dirección o vuelve a explorar.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Ir al inicio</ButtonLink>
        <ButtonLink href="/catalogo" variant="secondary">
          Ver catálogo
        </ButtonLink>
      </div>
      <Link href="/login" className="text-sm text-fog-400 underline-offset-4 hover:underline">
        Iniciar sesión
      </Link>
    </main>
  );
}
