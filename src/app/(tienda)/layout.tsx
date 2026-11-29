import { SessionNoticeBanner } from "@/components/auth/SessionNoticeBanner";
import { DataSourceBar } from "@/components/layout/DataSourceBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

/** Layout de la tienda pública. */
export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <DataSourceBar />
      <SiteHeader />
      <SessionNoticeBanner />
      <main id="contenido" tabIndex={-1} className="flex w-full flex-1 flex-col outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
