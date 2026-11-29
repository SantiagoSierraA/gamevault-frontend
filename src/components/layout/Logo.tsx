import Link from "next/link";
import { cn } from "@/lib/cn";

interface LogoProps {
  href?: string;
  className?: string;
  /** Texto secundario junto a la marca (p. ej. "Admin"). */
  tag?: string;
}

/** Marca GameVault UCN: bóveda hexagonal con núcleo de energía. */
export function Logo({ href = "/", className, tag }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label={tag ? `GameVault UCN ${tag}, ir al inicio` : "GameVault UCN, ir al inicio"}
    >
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="gv-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <path
          d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5L20 2.5Z"
          fill="#131829"
          stroke="url(#gv-logo)"
          strokeWidth="2.5"
        />
        <circle cx="20" cy="20" r="7.5" fill="none" stroke="url(#gv-logo)" strokeWidth="2.5" />
        <path d="M20 12.5v3M20 24.5v3M12.5 20h3M24.5 20h3" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
        <circle cx="20" cy="20" r="2.25" fill="#67e8f9" className="transition-transform duration-300 group-hover:scale-125 origin-center motion-reduce:transition-none" />
      </svg>
      <span className="flex items-baseline gap-1.5 font-display text-lg font-bold tracking-tight text-fog-50">
        GameVault
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-pulse-300">UCN</span>
        {tag ? (
          <span className="ml-1 rounded-md bg-volt-600/25 px-1.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-volt-200">
            {tag}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
