import { HomeFeatured } from "@/components/catalog/HomeFeatured";
import { ButtonLink } from "@/components/ui/Button";
import { GridIcon } from "@/components/ui/icons";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeFeatured />
    </>
  );
}

function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="vault-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        <p className="rounded-full border border-volt-400/40 bg-volt-600/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-volt-200">
          Tienda digital de videojuegos
        </p>
        <h1 className="max-w-3xl text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
          Abre la bóveda.{" "}
          <span className="bg-gradient-to-r from-volt-300 via-volt-400 to-pulse-300 bg-clip-text text-transparent">
            Tu próxima partida
          </span>{" "}
          te está esperando.
        </h1>
        <p className="max-w-xl text-lg text-fog-300">
          Explora el catálogo, aprovecha las ofertas y arma tu biblioteca. Puedes navegar sin
          iniciar sesión y crear tu cuenta cuando quieras comprar.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/catalogo" size="lg">
            <GridIcon className="size-5" />
            Explorar catálogo
          </ButtonLink>
          <ButtonLink href="/registro" size="lg" variant="secondary">
            Crear cuenta gratis
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
