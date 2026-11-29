"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";
import { ConfigError } from "@/lib/config";

/** Límite de error de App Router: la app nunca queda en blanco ante un fallo inesperado. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") console.error(error);
  }, [error]);

  const isConfig = error instanceof ConfigError || error.name === "ConfigError";

  return (
    <main id="contenido" className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-20">
      <ErrorState
        headingLevel="h1"
        title={isConfig ? "La aplicación no está bien configurada" : "Algo salió mal"}
        description={
          isConfig
            ? `${error.message} Revisa el archivo .env.local y reinicia el servidor.`
            : "Ocurrió un error inesperado al mostrar esta página. Puedes reintentar o volver al inicio."
        }
        requestId={error.digest}
        onRetry={reset}
        action={
          <ButtonLink href="/" variant="ghost">
            Ir al inicio
          </ButtonLink>
        }
      />
    </main>
  );
}
