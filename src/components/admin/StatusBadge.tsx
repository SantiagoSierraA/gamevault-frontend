import { cn } from "@/lib/cn";

export type StatusTone = "ok" | "muted" | "danger";

const TONES: Record<StatusTone, string> = {
  ok: "border-success-500/40 bg-success-500/10 text-success-300",
  muted: "border-warning-500/40 bg-warning-500/10 text-warning-300",
  danger: "border-danger-500/40 bg-danger-500/10 text-danger-300",
};

export function StatusBadge({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold", TONES[tone])}>
      {children}
    </span>
  );
}

export function gameStatus(game: { isActive: boolean; deletedAt: string | null }): [StatusTone, string] {
  if (game.deletedAt) return ["danger", "Eliminado"];
  return game.isActive ? ["ok", "Activo"] : ["muted", "Inactivo"];
}
