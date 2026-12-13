import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { VerifyView } from "./verify-view";

export const metadata: Metadata = { title: "Verificar correo" };

export default function VerifyPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <VerifyView />
    </Suspense>
  );
}
