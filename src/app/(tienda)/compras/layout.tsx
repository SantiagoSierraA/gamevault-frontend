import { Suspense } from "react";
import { RoleGate } from "@/components/auth/RoleGate";
import { LoadingState } from "@/components/ui/States";

/**
 * Las compras exigen sesión. RoleGate solo evita el acceso accidental: el backend responde 401
 * sin token y 404 ante la orden de otra persona. Va en Suspense porque lee la ruta actual.
 */
export default function OrdersLayout({ children }: LayoutProps<"/compras">) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      <Suspense fallback={<LoadingState label="Comprobando tu sesión…" />}>
        <RoleGate>{children}</RoleGate>
      </Suspense>
    </div>
  );
}
