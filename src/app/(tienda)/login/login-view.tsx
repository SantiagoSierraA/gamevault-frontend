"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthAside, AuthCard } from "@/components/auth/AuthCard";
import { DemoAccounts } from "@/components/auth/DemoAccounts";
import { LoginForm } from "@/components/auth/LoginForm";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/States";
import type { SubmitOutcome } from "@/hooks/use-form";
import { useSession } from "@/hooks/use-session";
import { getFieldErrors, getUserMessage, toAppError } from "@/lib/errors";
import { homeForRole } from "@/lib/navigation";
import { safeNextPath } from "@/lib/validators";
import type { LoginInput } from "@/types/auth";

/** Coordina el flujo de inicio de sesión: valida, llama al servicio y redirige según el rol. */
export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, user, login } = useSession();
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const nextParam = searchParams.get("next");
  const verifiedEmail = searchParams.get("email") ?? "";
  const justVerified = searchParams.get("verificada") === "1";

  const handleSubmit = async (values: LoginInput): Promise<SubmitOutcome<LoginInput> | void> => {
    setUnverifiedEmail(null);
    try {
      const loggedUser = await login(values);
      setRedirecting(true);
      router.replace(safeNextPath(nextParam, homeForRole(loggedUser.role)));
    } catch (caught) {
      const error = toAppError(caught);
      if (error.status === 401 && /verific/i.test(error.message)) {
        setUnverifiedEmail(values.email);
        return { formError: "Tu cuenta todavía no está verificada. Ingresa el código que te enviamos por correo." };
      }
      if (error.status === 401) {
        return { formError: "Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo." };
      }
      if (error.status === 403) {
        return {
          formError:
            "Tu cuenta está suspendida y no puede iniciar sesión. Si crees que es un error, contacta al equipo de GameVault UCN.",
        };
      }
      const fieldErrors = getFieldErrors(error) as SubmitOutcome<LoginInput>["fieldErrors"];
      return { fieldErrors, formError: getUserMessage(error) };
    }
  };

  if (redirecting) return <LoadingState label="Entrando a tu bóveda…" />;

  if (status === "authenticated" && user) {
    return (
      <AuthCard eyebrow="Sesión activa" title={`Hola, ${user.fullName}`}>
        <p className="text-sm text-fog-300">Ya iniciaste sesión con {user.email}.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={safeNextPath(nextParam, homeForRole(user.role))}>Continuar</ButtonLink>
          <ButtonLink href="/catalogo" variant="secondary">
            Ir al catálogo
          </ButtonLink>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Bienvenido de vuelta"
      title="Inicia sesión"
      description="Accede a tu biblioteca, tus compras y tu lista de deseados."
      footer={
        <p>
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-semibold text-brand-300 underline-offset-4 hover:underline">
            Crea una gratis
          </Link>
          . ¿Tienes un código pendiente?{" "}
          <Link href="/verificar" className="font-semibold text-brand-300 underline-offset-4 hover:underline">
            Verifica tu correo
          </Link>
          .
        </p>
      }
      aside={
        <AuthAside
          title="Tu colección, siempre a mano."
          points={[
            "Retoma tus compras y tu biblioteca desde cualquier equipo.",
            "Tu carrito de invitado se conserva al iniciar sesión.",
            "Ofertas y lanzamientos destacados cada semana.",
          ]}
        />
      }
    >
      {justVerified ? (
        <Alert tone="success" title="Cuenta verificada">
          Ya puedes iniciar sesión con tu correo y contraseña.
        </Alert>
      ) : null}
      {nextParam ? (
        <Alert tone="info">Inicia sesión para continuar; te llevaremos de vuelta a donde estabas.</Alert>
      ) : null}
      <LoginForm defaultEmail={verifiedEmail} onSubmit={handleSubmit} />
      {unverifiedEmail ? (
        <ButtonLink href={`/verificar?email=${encodeURIComponent(unverifiedEmail)}`} variant="secondary">
          Verificar mi correo
        </ButtonLink>
      ) : null}
      <DemoAccounts />
    </AuthCard>
  );
}
