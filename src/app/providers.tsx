"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "@/hooks/use-session";

/** Estado transversal de la aplicación (sesión; luego, carrito). */
export function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
