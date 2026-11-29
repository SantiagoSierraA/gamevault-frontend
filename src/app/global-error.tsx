"use client";

/** Último recurso si falla el layout raíz: HTML mínimo, sin dependencias de la app. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const isConfig = error.name === "ConfigError";
  return (
    <html lang="es">
      <body style={{ background: "#0a0d18", color: "#eef0f8", fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <main style={{ maxWidth: 560, margin: "15vh auto", padding: 24 }}>
          <h1 style={{ fontSize: 28 }}>{isConfig ? "Configuración inválida" : "GameVault UCN no pudo cargar"}</h1>
          <p style={{ color: "#c3c8db", lineHeight: 1.6 }}>
            {isConfig
              ? `${error.message} Revisa .env.local y reinicia el servidor.`
              : "Ocurrió un error inesperado. Intenta recargar la página."}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: "12px 20px", borderRadius: 12, border: 0, background: "#7c3aed", color: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
