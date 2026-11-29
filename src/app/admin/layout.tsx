import { RoleGate } from "@/components/auth/RoleGate";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { DataSourceBar } from "@/components/layout/DataSourceBar";

/**
 * Layout administrativo, separado de la tienda. RoleGate evita el acceso accidental de una
 * sesión sin rol admin; la autorización real de cada operación /admin/* la aplica el backend (403).
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <DataSourceBar />
      <AdminHeader />
      <main id="contenido" tabIndex={-1} className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-10 outline-none sm:px-6 lg:px-8">
        <RoleGate roles={["admin"]}>{children}</RoleGate>
      </main>
    </>
  );
}
