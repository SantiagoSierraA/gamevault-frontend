"use client";

import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { useForm, type SubmitOutcome } from "@/hooks/use-form";
import { PASSWORD_MIN_LENGTH, validateRegister } from "@/lib/validators";
import type { RegisterFormValues } from "@/types/auth";

interface RegisterFormProps {
  onSubmit: (values: RegisterFormValues) => Promise<SubmitOutcome<RegisterFormValues> | void>;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const { values, errors, formError, submitting, setField, handleSubmit, formRef, formErrorRef } = useForm<RegisterFormValues>({
    initialValues: { fullName: "", email: "", password: "", confirmPassword: "" },
    validate: validateRegister,
    onSubmit,
  });

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FormError ref={formErrorRef} message={formError} title="No pudimos crear la cuenta" />
      <TextField
        label="Nombre completo"
        name="fullName"
        autoComplete="name"
        required
        maxLength={255}
        value={values.fullName}
        onChange={(event) => setField("fullName", event.target.value)}
        error={errors.fullName}
        readOnly={submitting}
      />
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
        hint="Te enviaremos un código para verificarlo."
        readOnly={submitting}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="new-password"
        required
        maxLength={128}
        value={values.password}
        onChange={(event) => setField("password", event.target.value)}
        error={errors.password}
        hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres, combinando letras y números.`}
        readOnly={submitting}
      />
      <PasswordField
        label="Confirmar contraseña"
        name="confirmPassword"
        autoComplete="new-password"
        required
        maxLength={128}
        value={values.confirmPassword}
        onChange={(event) => setField("confirmPassword", event.target.value)}
        error={errors.confirmPassword}
        readOnly={submitting}
      />
      <Button type="submit" size="lg" fullWidth loading={submitting} loadingText="Creando cuenta…">
        Crear cuenta
      </Button>
    </form>
  );
}
