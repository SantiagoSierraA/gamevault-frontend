import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { InboxIcon, RefreshIcon, XCircleIcon } from "@/components/ui/icons";

/** Estados de interfaz reutilizables: carga, vacío y error. */

interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = "Cargando…", className }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-3 py-16 text-fog-300", className)}
    >
      <Spinner className="text-pulse-300 [&_svg]:size-7" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

interface StatePanelProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  /** Nivel del encabezado para respetar la jerarquía de la página. */
  headingLevel?: "h1" | "h2" | "h3";
}

function StatePanel({
  title,
  description,
  icon,
  action,
  className,
  headingLevel: Heading = "h2",
}: StatePanelProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-dashed",
        "border-night-600 bg-night-850/60 px-6 py-12 text-center animate-fade-up",
        className,
      )}
    >
      {icon ? <div className="grid size-14 place-items-center rounded-2xl bg-night-700">{icon}</div> : null}
      <div className="flex max-w-md flex-col gap-2">
        <Heading className="text-xl font-semibold">{title}</Heading>
        {description ? <div className="text-sm text-fog-300">{description}</div> : null}
      </div>
      {action ? <div className="flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}

export function EmptyState(props: Omit<StatePanelProps, "icon"> & { icon?: ReactNode }) {
  return <StatePanel {...props} icon={props.icon ?? <InboxIcon className="size-7 text-pulse-300" />} />;
}

interface ErrorStateProps extends Omit<StatePanelProps, "icon" | "title"> {
  title?: string;
  /** Si se entrega, muestra el botón "Reintentar". */
  onRetry?: () => void;
  retrying?: boolean;
  /** Identificador de la solicitud para diagnóstico (no es información sensible). */
  requestId?: string | null;
}

export function ErrorState({
  title = "No pudimos cargar esta información",
  description,
  onRetry,
  retrying,
  requestId,
  action,
  ...rest
}: ErrorStateProps) {
  return (
    <div role="alert">
      <StatePanel
        title={title}
        icon={<XCircleIcon className="size-7 text-danger-300" />}
        description={
          <>
            {description}
            {requestId ? (
              <p className="mt-2 text-xs text-fog-400">
                Código de diagnóstico: <code className="font-mono">{requestId}</code>
              </p>
            ) : null}
          </>
        }
        action={
          onRetry || action ? (
            <>
              {onRetry ? (
                <Button
                  variant="secondary"
                  onClick={onRetry}
                  loading={retrying}
                  loadingText="Reintentando…"
                  icon={<RefreshIcon className="size-4" />}
                >
                  Reintentar
                </Button>
              ) : null}
              {action}
            </>
          ) : undefined
        }
        {...rest}
      />
    </div>
  );
}
