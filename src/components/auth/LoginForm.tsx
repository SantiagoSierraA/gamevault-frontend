"use client";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { useForm, type SubmitOutcome } from "@/hooks/use-form";
import { validateLogin } from "@/lib/validators";
import type { LoginInput } from "@/types/auth";

interface LoginFormProps {
  defaultEmail?: string;
  onSubmit: (values: LoginInput) => Promise<SubmitOutcome<LoginInput> | void>;
}

export function LoginForm({ defaultEmail = "", onSubmit }: LoginFormProps) {
  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } = useForm<LoginInput>({
    initialValues: { email: defaultEmail, password: "" },
    validate: validateLogin,
    onSubmit,
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormError ref={formErrorRef} message={formError} title="No pudimos iniciar sesión" />
      <TextField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        value={values.email}
        onChange={(event) => setField("email", event.target.value)}
        error={errors.email}
        readOnly={submitting}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="current-password"
        required
        value={values.password}
        onChange={(event) => setField("password", event.target.value)}
        error={errors.password}
        readOnly={submitting}
      />
      <Button type="submit" size="lg" fullWidth loading={submitting} loadingText="Ingresando…">
        Iniciar sesión
      </Button>
    </form>
  );
}
