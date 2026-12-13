import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/States";
import { LoginView } from "./login-view";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <LoginView />
    </Suspense>
  );
}
