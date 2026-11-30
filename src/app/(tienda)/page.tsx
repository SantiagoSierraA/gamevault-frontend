import { HomeFeatured } from "@/components/catalog/HomeFeatured";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { ButtonLink } from "@/components/ui/Button";
import { BoltIcon, GamepadIcon, GridIcon } from "@/components/ui/icons";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeFeatured />
    </>
  );
}

/** Banner principal: el texto manda; el mando rota a la derecha (debajo en móviles). */
function HomeHero() {
  return (
    <section aria-labelledby="hero-titulo" className="relative overflow-hidden border-b border-night-700/60">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-12 pt-12 sm:px-6 md:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-4 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="relative z-10 flex flex-col items-start gap-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-night-600 bg-night-800/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-fog-300">
            <GamepadIcon className="size-4 text-brand-400" />
            Tienda digital de videojuegos
          </p>
          <h1
            id="hero-titulo"
            className="text-[2.5rem] leading-[1.04] tracking-[-0.005em] sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem]"
          >
            <span className="block">Abre la bóveda.</span>
            <span className="block">Tu próxima partida</span>
            <span className="block text-brand-500">te está esperando.</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-fog-300">
            Explora el catálogo, aprovecha las ofertas y arma tu biblioteca. Puedes navegar sin iniciar sesión y crear
            tu cuenta cuando quieras comprar.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/catalogo" size="lg">
              <GridIcon className="size-5" />
              Explorar catálogo
            </ButtonLink>
            <ButtonLink href="/registro" size="lg" variant="secondary">
              <BoltIcon className="size-5" />
              Crear cuenta gratis
            </ButtonLink>
          </div>
        </div>
        <HeroShowcase className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none" />
      </div>
    </section>
  );
}
