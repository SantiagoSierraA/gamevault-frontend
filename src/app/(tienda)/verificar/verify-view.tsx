"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { VerifyForm } from "@/components/auth/VerifyForm";
import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/icons";
import { formatClock, useCountdown } from "@/hooks/use-countdown";
import { useDemoTools } from "@/hooks/use-demo-tools";
import type { SubmitOutcome } from "@/hooks/use-form";
import { usePendingVerification } from "@/hooks/use-pending-verification";
import { getFieldErrors, getUserMessage, toAppError } from "@/lib/errors";
import {
  clearPendingVerification,
  RESEND_COOLDOWN_SECONDS,
  savePendingVerification,
  VERIFICATION_TTL_SECONDS,
} from "@/lib/pending-verification";
import { normalizeEmail, validateEmail } from "@/lib/validators";
import { getServices } from "@/services";
import type { VerifyInput } from "@/types/auth";

/** Intentos fallidos antes del bloqueo, según el contrato del backend (VERIFICATION_MAX_ATTEMPTS). */
const MAX_ATTEMPTS = 5;

type ResendState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; message: string }
  | { status: "error"; message: string };

/**
 * Coordina la verificación de correo: expiración del código (15 min), reintentos, reenvío con
 * espera (60 s) y bloqueo temporal (429 con Retry-After) según el contrato del backend.
 */
export function VerifyView() {
  const searchParams = useSearchParams();
  const pending = usePendingVerification();
  const { hints } = useDemoTools();
  const initialEmail = searchParams.get("email") ?? pending?.email ?? "";
  const justSent = searchParams.get("enviado") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [blockedUntil, setBlockedUntil] = useState<number | null>(null);
  const [resend, setResend] = useState<ResendState>({ status: "idle" });
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  const matchesPending = pending !== null && pending.email === normalizeEmail(email);
  const expiresIn = useCountdown(matchesPending ? pending.sentAt + VERIFICATION_TTL_SECONDS * 1000 : null);
  const resendIn = useCountdown(matchesPending ? pending.sentAt + RESEND_COOLDOWN_SECONDS * 1000 : null);
  const blockedFor = useCountdown(blockedUntil);
  const blocked = blockedFor > 0;

  const handleVerify = async (values: VerifyInput): Promise<SubmitOutcome<VerifyInput> | void> => {
    try {
      await getServices().auth.verify(values);
      clearPendingVerification();
      setVerifiedEmail(normalizeEmail(values.email));
    } catch (caught) {
      const error = toAppError(caught);
      if (error.status === 429) {
        if (error.retryAfterSeconds) setBlockedUntil(Date.now() + error.retryAfterSeconds * 1000);
        setFailedAttempts(0);
        return { formError: "Demasiados intentos. La verificación quedó bloqueada temporalmente." };
      }
      if (error.status === 401) {
        setFailedAttempts((count) => count + 1);
        return {
          fieldErrors: { code: "El código es incorrecto o ya venció." },
          formError:
            "No pudimos verificar la cuenta con ese código. Revisa que sea el último que recibiste o solicita uno nuevo.",
        };
      }
      return {
        fieldErrors: getFieldErrors(error) as SubmitOutcome<VerifyInput>["fieldErrors"],
        formError: getUserMessage(error),
      };
    }
  };

  const handleResend = async () => {
    if (validateEmail(email)) {
      setResend({ status: "error", message: "Ingresa un correo válido para reenviar el código." });
      return;
    }
    setResend({ status: "sending" });
    try {
      const result = await getServices().auth.resendVerification(email);
      savePendingVerification(normalizeEmail(email));
      setFailedAttempts(0);
      setResend({ status: "sent", message: result.message });
    } catch (error) {
      setResend({ status: "error", message: getUserMessage(error) });
    }
  };

  if (verifiedEmail) {
    return (
      <AuthCard eyebrow="Todo listo" title="¡Cuenta verificada!">
        <Alert tone="success" title="Tu correo quedó confirmado">
          Ya puedes iniciar sesión con {verifiedEmail}.
        </Alert>
        <ButtonLink href={`/login?email=${encodeURIComponent(verifiedEmail)}&verificada=1`} size="lg" fullWidth>
          Iniciar sesión
        </ButtonLink>
      </AuthCard>
    );
  }

  const codeStatus = matchesPending ? (
    expiresIn > 0 ? (
      <span>
        El código vence en <strong className="font-mono text-fog-100">{formatClock(expiresIn)}</strong>.
      </span>
    ) : (
      <span className="text-warning-300">Este código ya venció. Solicita uno nuevo.</span>
    )
  ) : (
    <span>El código tiene 6 dígitos y vence 15 minutos después de enviado.</span>
  );

  return (
    <AuthCard
      eyebrow="Verificación de correo"
      title="Confirma tu correo"
      description={
        <span className="flex items-start gap-2">
          <MailIcon className="mt-0.5 size-4 shrink-0 text-pulse-300" />
          Ingresa el código de 6 dígitos que enviamos a tu correo para activar la cuenta.
        </span>
      }
      footer={
        <p>
          ¿Ya verificaste tu cuenta?{" "}
          <Link href="/login" className="font-semibold text-volt-300 underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </p>
      }
    >
      {justSent && resend.status === "idle" ? (
        <Alert tone="info" title="Revisa tu correo">
          Si el correo puede registrarse, te enviamos un código de verificación.
        </Alert>
      ) : null}
      {hints ? (
        <Alert tone="warning" title="Modo simulado">
          No se envían correos reales. El código de demostración es{" "}
          <code className="font-mono font-semibold text-fog-50">{hints.verificationCode}</code>.
        </Alert>
      ) : null}
      {blocked ? (
        <Alert tone="warning" title="Verificación bloqueada temporalmente">
          Superaste el máximo de intentos. Podrás volver a intentarlo en{" "}
          <strong className="font-mono">{formatClock(blockedFor)}</strong>.
        </Alert>
      ) : failedAttempts > 0 ? (
        <Alert tone="warning">
          Intentos fallidos: {failedAttempts} de {MAX_ATTEMPTS}. Al llegar a {MAX_ATTEMPTS}, la verificación
          se bloquea por 30 minutos.
        </Alert>
      ) : null}

      <VerifyForm defaultEmail={initialEmail} blocked={blocked} codeStatus={codeStatus} onSubmit={handleVerify} onEmailChange={setEmail} />

      <div className="flex flex-col gap-3 rounded-xl border border-night-600/60 bg-night-850/60 p-4">
        <p className="text-sm text-fog-300">¿No te llegó el código o ya venció?</p>
        <Button
          variant="secondary"
          onClick={handleResend}
          loading={resend.status === "sending"}
          loadingText="Enviando…"
          disabled={resendIn > 0}
        >
          {resendIn > 0 ? `Reenviar código (${formatClock(resendIn)})` : "Reenviar código"}
        </Button>
        {resend.status === "sent" ? <Alert tone="success">{resend.message}</Alert> : null}
        {resend.status === "error" ? <Alert tone="error">{resend.message}</Alert> : null}
      </div>
    </AuthCard>
  );
}
