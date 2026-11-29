import type { ReactNode } from "react";

interface AuthCardProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Panel lateral decorativo en pantallas anchas. */
  aside?: ReactNode;
}

/** Composición común de las pantallas de identidad (login, registro, verificación). */
export function AuthCard({ eyebrow, title, description, children, footer, aside }: AuthCardProps) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:px-8">
      <section className="surface relative flex flex-col gap-6 overflow-hidden p-6 sm:p-8 animate-fade-up">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-volt-400/70 to-transparent" />
        <header className="flex flex-col gap-2">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pulse-300">{eyebrow}</p>
          ) : null}
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          {description ? <div className="text-sm text-fog-300">{description}</div> : null}
        </header>
        {children}
        {footer ? <div className="border-t border-night-600/60 pt-5 text-sm text-fog-300">{footer}</div> : null}
      </section>
      {aside ? <aside className="hidden lg:block">{aside}</aside> : null}
    </div>
  );
}

/** Panel ilustrativo con la propuesta de valor (solo pantallas anchas). */
export function AuthAside({ title, points }: { title: string; points: string[] }) {
  return (
    <div className="vault-grid relative overflow-hidden rounded-[var(--radius-card)] border border-night-600/60 bg-night-850/60 p-10">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-volt-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 size-64 rounded-full bg-pulse-500/20 blur-3xl" />
      <p className="relative font-display text-3xl font-bold leading-tight text-fog-50">{title}</p>
      <ul className="relative mt-8 flex flex-col gap-4">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3 text-fog-200">
            <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-gradient-to-br from-volt-400 to-pulse-400" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
