import Link from "next/link";
import { GameVaultWordmark } from "@/components/brand/GameVaultLogo";
import { cn } from "@/lib/cn";

interface LogoProps {
  href?: string;
  className?: string;
  /** Texto secundario junto a la marca (p. ej. "Admin"). */
  tag?: string;
  /** Altura del logotipo; el ancho se ajusta solo (se conserva la proporción del original). */
  size?: "md" | "lg";
}

/** Logotipo oficial de GameVault UCN enlazado al inicio. */
export function Logo({ href = "/", className, tag, size = "md" }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center gap-2 rounded-lg", className)}
      aria-label={tag ? `GameVault UCN ${tag}, ir al inicio` : "GameVault UCN, ir al inicio"}
    >
      <GameVaultWordmark className={cn("w-auto", size === "lg" ? "h-16" : "h-11 sm:h-12")} />
      {tag ? (
        <span className="rounded-md bg-brand-600/20 px-1.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-brand-200">
          {tag}
        </span>
      ) : null}
    </Link>
  );
}
