"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthAside, AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";
import type { SubmitOutcome } from "@/hooks/use-form";
import { getFieldErrors, getUserMessage } from "@/lib/errors";
import { savePendingVerification } from "@/lib/pending-verification";
import { normalizeEmail } from "@/lib/validators";
import { getServices } from "@/services";
import type { RegisterFormValues } from "@/types/auth";

/** Nombres de campo del backend → nombres del formulario. */
const FIELD_MAP: Record<string, keyof RegisterFormValues> = {
  full_name: "fullName",
  email: "email",
  password: "password",
};

export function RegisterView() {
  const router = useRouter();

  const handleSubmit = async (
    values: RegisterFormValues,
  ): Promise<SubmitOutcome<RegisterFormValues> | void> => {
    try {
      await getServices().auth.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      const email = normalizeEmail(values.email);
      savePendingVerification(email);
      router.push(`/verificar?email=${encodeURIComponent(email)}&enviado=1`);
    } catch (error) {
      const fieldErrors: SubmitOutcome<RegisterFormValues>["fieldErrors"] = {};
      for (const [field, message] of Object.entries(getFieldErrors(error))) {
        const mapped = FIELD_MAP[field];
        if (mapped) fieldErrors[mapped] = message;
      }
      return { fieldErrors, formError: getUserMessage(error) };
    }
  };

  return (
    <AuthCard
      eyebrow="Únete a GameVault"
      title="Crea tu cuenta"
      description="Regístrate para comprar, armar tu biblioteca y publicar reseñas."
      footer={
        <p>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-brand-300 underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </p>
      }
      aside={
        <AuthAside
          title="Una cuenta, toda tu colección."
          points={[
            "Verificamos tu correo con un código de 6 dígitos.",
            "Tus compras quedan en tu biblioteca para siempre.",
            "Guarda juegos en tu lista de deseados y no te pierdas sus ofertas.",
          ]}
        />
      }
    >
      <RegisterForm onSubmit={handleSubmit} />
    </AuthCard>
  );
}
