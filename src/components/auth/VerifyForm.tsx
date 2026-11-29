"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { TextField } from "@/components/ui/TextField";
import { useForm, type SubmitOutcome } from "@/hooks/use-form";
import { VERIFICATION_CODE_LENGTH, validateVerify } from "@/lib/validators";
import type { VerifyInput } from "@/types/auth";

interface VerifyFormProps {
  defaultEmail?: string;
  /** Bloqueo temporal informado por el servidor (429): impide enviar. */
  blocked?: boolean;
  /** Información bajo el campo del código (expiración, intentos). */
  codeStatus?: ReactNode;
  onSubmit: (values: VerifyInput) => Promise<SubmitOutcome<VerifyInput> | void>;
  onEmailChange?: (email: string) => void;
}

export function VerifyForm({
  defaultEmail = "",
  blocked = false,
  codeStatus,
  onSubmit,
  onEmailChange,
}: VerifyFormProps) {
  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } = useForm<VerifyInput>({
    initialValues: { email: defaultEmail, code: "" },
    validate: validateVerify,
    onSubmit,
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormError ref={formErrorRef} message={formError} title="No pudimos verificar la cuenta" />
      <TextField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        value={values.email}
        onChange={(event) => {
          setField("email", event.target.value);
          onEmailChange?.(event.target.value);
        }}
        error={errors.email}
        readOnly={submitting}
      />
      <TextField
        label="Código de verificación"
        name="code"
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={VERIFICATION_CODE_LENGTH}
        required
        placeholder="000000"
        className="[&_input]:font-mono [&_input]:text-xl [&_input]:tracking-[0.5em]"
        value={values.code}
        onChange={(event) => setField("code", event.target.value.replace(/\D/g, ""))}
        error={errors.code}
        hint={codeStatus}
        readOnly={submitting}
      />
      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={submitting}
        loadingText="Verificando…"
        disabled={blocked}
      >
        Verificar cuenta
      </Button>
    </form>
  );
}
