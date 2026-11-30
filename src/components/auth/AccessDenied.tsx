import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { LockIcon, ShieldIcon } from "@/components/ui/icons";
import { loginHref } from "@/lib/navigation";

interface AccessDeniedProps {
  /** 401 = falta iniciar sesión · 403 = la sesión no tiene el rol necesario. */
  reason: 401 | 403;
  returnTo?: string;
}

/** Respuesta clara ante un acceso no permitido. No es un control de seguridad: lo es el backend. */
export function AccessDenied({ reason, returnTo }: AccessDeniedProps) {
  if (reason === 401) {
    return (
      <EmptyState
        headingLevel="h1"
        icon={<LockIcon className="size-7 text-brand-300" />}
        title="Inicia sesión para continuar"
        description="Esta sección es personal. Inicia sesión y te traeremos de vuelta aquí."
        action={
          <>
            <ButtonLink href={loginHref(returnTo)}>Iniciar sesión</ButtonLink>
            <ButtonLink href="/registro" variant="secondary">
              Crear cuenta
            </ButtonLink>
          </>
        }
      />
    );
  }
  return (
    <EmptyState
      headingLevel="h1"
      icon={<ShieldIcon className="size-7 text-danger-300" />}
      title="No tienes permiso para ver esta sección"
      description={
        <>
          Tu cuenta no tiene el rol necesario (error 403). Si intentas la operación directamente,
          el servidor también la rechazará.
        </>
      }
      action={
        <ButtonLink href="/" variant="secondary">
          Volver al inicio
        </ButtonLink>
      }
    />
  );
}
