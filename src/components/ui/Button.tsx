import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition " +
  "duration-150 select-none disabled:cursor-not-allowed disabled:opacity-60 " +
  "active:translate-y-px motion-reduce:transition-none";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-volt-600 text-white shadow-[0_8px_24px_-10px_rgb(124_58_237/0.9)] " +
    "hover:bg-volt-700 disabled:hover:bg-volt-600",
  secondary:
    "border border-night-500 bg-night-750 text-fog-100 hover:border-pulse-400/70 hover:bg-night-700",
  ghost: "text-fog-200 hover:bg-night-700 hover:text-fog-50",
  danger: "bg-danger-600 text-white hover:bg-danger-500/90 disabled:hover:bg-danger-600",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-6 text-base",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Muestra un indicador, deshabilita el botón y anuncia el texto de carga. */
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  icon,
  fullWidth,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, cn(fullWidth && "w-full", className))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

/** Enlace con apariencia de botón (navegación, no acciones). */
export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
  ...rest
}: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, cn(fullWidth && "w-full", className))} {...rest} />;
}
