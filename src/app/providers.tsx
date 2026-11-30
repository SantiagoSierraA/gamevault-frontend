"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/hooks/use-cart";
import { SessionProvider } from "@/hooks/use-session";

/** Estado transversal de la aplicación: sesión y, dependiendo de ella, el carrito. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartProvider>{children}</CartProvider>
    </SessionProvider>
  );
}
