"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/hooks/use-cart";
import { SessionProvider } from "@/hooks/use-session";
import { WishlistProvider } from "@/hooks/use-wishlist";

/** Estado transversal de la aplicación: sesión y, dependiendo de ella, el carrito y los deseados. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CartProvider>
        <WishlistProvider>{children}</WishlistProvider>
      </CartProvider>
    </SessionProvider>
  );
}
