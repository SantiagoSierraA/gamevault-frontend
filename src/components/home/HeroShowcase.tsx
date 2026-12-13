"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { GameVaultEmblem } from "@/components/brand/GameVaultLogo";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Ilustración dinámica del banner: un solo mando visible que rota cada pocos segundos con un
 * desvanecimiento secuencial (el saliente termina de irse antes de que entre el siguiente).
 * Es decorativa: las imágenes no tienen texto alternativo, pero los controles sí son accesibles.
 * - Se detiene al pasar el puntero o el foco, si la pestaña no está visible, si la persona la
 *   pausa (WCAG 2.2.2) o si el sistema pide movimiento reducido.
 */

const CONTROLLERS = [
  { src: "/hero/controller-modern.svg", label: "Mando moderno" },
  { src: "/hero/controller-classic.svg", label: "Mando clásico" },
  { src: "/hero/controller-offset.svg", label: "Mando de diseño alternativo" },
  { src: "/hero/controller-arcade.svg", label: "Control arcade" },
] as const;

const INTERVAL_MS = 6000;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function HeroShowcase({ className }: { className?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const autoplay = !paused && !interacting && !reducedMotion;

  const next = useCallback(() => setActive((index) => (index + 1) % CONTROLLERS.length), []);

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") next();
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, next]);

  return (
    <div
      className={cn("relative", className)}
      onPointerEnter={() => setInteracting(true)}
      onPointerLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
      }}
    >
      {/* Marca de agua: emblema del logotipo con un arco de luz azul, como en la portada de referencia. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <svg viewBox="0 0 600 420" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid meet">
          <ellipse cx="330" cy="190" rx="250" ry="120" fill="none" stroke="#246BC4" strokeOpacity=".55" strokeWidth="3" transform="rotate(-18 330 190)" strokeDasharray="980 600" />
        </svg>
        <GameVaultEmblem className="absolute left-1/2 top-[4%] h-[72%] w-auto -translate-x-[30%] opacity-[0.16] grayscale-[35%]" />
      </div>

      <div className="relative aspect-[16/11] w-full">
        {CONTROLLERS.map((controller, index) => {
          const visible = index === active;
          return (
            // eslint-disable-next-line @next/next/no-img-element -- SVG decorativo liviano servido desde /public
            <img
              key={controller.src}
              src={controller.src}
              alt=""
              aria-hidden="true"
              draggable={false}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              className={cn(
                "absolute inset-0 size-full select-none object-contain transition-[opacity,transform] ease-out motion-reduce:transition-none",
                visible
                  ? "translate-x-0 opacity-100 delay-300 duration-500"
                  : "pointer-events-none translate-x-4 opacity-0 delay-0 duration-300",
              )}
            />
          );
        })}
      </div>

      <div className="relative mt-2 flex items-center justify-center gap-2" role="group" aria-label="Ilustración del banner">
        {CONTROLLERS.map((controller, index) => (
          <button
            key={controller.src}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Mostrar ${controller.label.toLowerCase()}`}
            aria-pressed={index === active}
            className="group grid h-8 w-7 place-items-center rounded-md"
          >
            <span
              className={cn(
                "block h-1 rounded-full transition-all motion-reduce:transition-none",
                index === active ? "w-6 bg-brand-400" : "w-3 bg-night-500 group-hover:bg-fog-500",
              )}
            />
          </button>
        ))}
        {reducedMotion ? null : (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Reanudar la animación del banner" : "Pausar la animación del banner"}
            className="ml-1 grid size-8 place-items-center rounded-md text-fog-400 hover:bg-night-700 hover:text-fog-100"
          >
            {paused ? <PlayIcon className="size-3.5" /> : <PauseIcon className="size-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}
