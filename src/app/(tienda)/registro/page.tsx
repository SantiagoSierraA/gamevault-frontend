import type { Metadata } from "next";
import { RegisterView } from "./register-view";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return <RegisterView />;
}
