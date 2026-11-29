"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  /** Mensaje de error; marca el campo como inválido y se anuncia a lectores de pantalla. */
  error?: string;
  hint?: ReactNode;
  /** Elemento al final del campo (p. ej. botón mostrar/ocultar). */
  trailing?: ReactNode;
  id?: string;
}

export const inputClasses =
  "w-full rounded-xl border bg-night-850 px-4 py-3 text-base text-fog-50 placeholder:text-fog-500 " +
  "transition focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-pulse-300 disabled:opacity-60";

export function TextField({
  label,
  error,
  hint,
  trailing,
  id,
  className,
  required,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-sm font-medium text-fog-200">
        {label}
        {required ? (
          <span className="ml-1 text-volt-300" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          className={cn(
            inputClasses,
            trailing ? "pr-12" : undefined,
            error ? "border-danger-300/80" : "border-night-600 hover:border-night-500",
          )}
          {...rest}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-danger-300">
          <span aria-hidden="true">●</span>
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-sm text-fog-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
