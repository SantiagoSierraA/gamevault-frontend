import { Suspense } from "react";
import { SessionNoticeBanner } from "@/components/auth/SessionNoticeBanner";
import { CartMergeNotice } from "@/components/cart/CartMergeNotice";
import { DataSourceBar } from "@/components/layout/DataSourceBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, SiteHeaderFallback } from "@/components/layout/SiteHeader";

/**
 * Layout de la tienda pública. La cabecera y el aviso de sesión leen la ruta actual, que en
 * rutas dinámicas (/juegos/[id]) solo se conoce al solicitar la página: van dentro de Suspense
 * para que el resto del layout se prerenderice.
 */
export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <DataSourceBar />
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
        <SessionNoticeBanner />
      </Suspense>
      <CartMergeNotice />
      <main id="contenido" tabIndex={-1} className="flex w-full flex-1 flex-col outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
