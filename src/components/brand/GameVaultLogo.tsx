"use client";

import { useId, type SVGProps } from "react";

/**
 * Logotipo oficial de GameVault UCN (public/brand/gamevault-ucn-logo.svg), en línea para que
 * use la tipografía Inter de la app. Se respetan trazados, proporciones y colores del original;
 * el id del degradado es único por instancia (puede haber varios logos en la misma página).
 */

const COLORS = { blueFrom: "#4A9AF0", blueTo: "#246BC4", vault: "#101D2D", white: "#F4F7FB", muted: "#91A8C2" };

function EmblemPaths({ gradientId }: { gradientId: string }) {
  return (
    <g transform="translate(22 18)">
      <path
        d="M36 18 H196 V133 C196 205 153 246 116 262 C79 246 36 205 36 133 Z"
        fill={COLORS.vault}
        stroke={`url(#${gradientId})`}
        strokeWidth="13"
        strokeLinejoin="round"
      />
      <path
        d="M76 60 V137 C76 174 92 194 116 207 C140 194 156 174 156 137 V60"
        fill="none"
        stroke={COLORS.white}
        strokeWidth="25"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <path d="M116 86 L82 126 H101 V171 H131 V126 H150 Z" fill={`url(#${gradientId})`} />
      <path d="M116 185 V211 M103 198 H129" stroke={COLORS.white} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

function Gradient({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={COLORS.blueFrom} />
        <stop offset="1" stopColor={COLORS.blueTo} />
      </linearGradient>
    </defs>
  );
}

type LogoSvgProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children">;

/**
 * Logotipo completo (emblema + "GameVault" + "UCN"). El viewBox recorta solo el margen vacío del
 * lienzo original (1100×300) para que el logo no se vea diminuto; trazados y escala no cambian.
 */
export function GameVaultWordmark(props: LogoSvgProps) {
  const id = `gv-blue-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="44 26 740 270" aria-hidden="true" focusable="false" {...props}>
      <Gradient id={id} />
      <EmblemPaths gradientId={id} />
      <g fontFamily="var(--font-body), Inter, 'Segoe UI', Arial, sans-serif">
        <text x="275" y="164" fontSize="94" fontWeight="750" letterSpacing="-3" fill={COLORS.white}>
          Game<tspan fill={COLORS.blueFrom}>Vault</tspan>
        </text>
        <text x="283" y="226" fontSize="27" fontWeight="650" letterSpacing="10" fill={COLORS.muted}>
          UCN
        </text>
      </g>
    </svg>
  );
}

/** Solo el emblema (bóveda en U con flecha), recortado del logotipo original. */
export function GameVaultEmblem(props: LogoSvgProps) {
  const id = `gv-blue-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="44 26 188 270" aria-hidden="true" focusable="false" {...props}>
      <Gradient id={id} />
      <EmblemPaths gradientId={id} />
    </svg>
  );
}
