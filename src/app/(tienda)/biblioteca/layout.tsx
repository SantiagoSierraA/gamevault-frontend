import { Suspense } from "react";
import { RoleGate } from "@/components/auth/RoleGate";
import { LoadingState } from "@/components/ui/States";

// RoleGate es solo visual: sin sesión el backend responde 401 igual.
export default function LibraryLayout({ children }: LayoutProps<"/biblioteca">) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 md:py-10 lg:px-8">
      <Suspense fallback={<LoadingState label="Comprobando tu sesión…" />}>
        <RoleGate>{children}</RoleGate>
      </Suspense>
    </div>
  );
}
