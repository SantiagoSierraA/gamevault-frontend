import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AlertIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from "@/components/ui/icons";

export type AlertTone = "info" | "success" | "warning" | "error";

const TONES: Record<AlertTone, { box: string; icon: ReactNode }> = {
  info: {
    box: "border-pulse-400/40 bg-pulse-500/10 text-pulse-200",
    icon: <InfoIcon className="size-5 shrink-0" />,
  },
  success: {
    box: "border-success-500/40 bg-success-500/10 text-success-300",
    icon: <CheckCircleIcon className="size-5 shrink-0" />,
  },
  warning: {
    box: "border-warning-500/40 bg-warning-500/10 text-warning-300",
    icon: <AlertIcon className="size-5 shrink-0" />,
  },
  error: {
    box: "border-danger-500/40 bg-danger-500/10 text-danger-300",
    icon: <XCircleIcon className="size-5 shrink-0" />,
  },
};

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Mensaje de estado. Los errores y advertencias usan role="alert" (se anuncian de inmediato);
 * la información y el éxito usan role="status" (anuncio cortés).
 */
export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const { box, icon } = TONES[tone];
  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-xl border px-4 py-3 text-sm animate-fade-up", box, className)}
    >
      {icon}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title ? <p className="font-semibold text-fog-50">{title}</p> : null}
        {children ? <div className="text-fog-200">{children}</div> : null}
        {action ? <div className="mt-1">{action}</div> : null}
      </div>
    </div>
  );
}
