"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";

/** Resultado de un envío: errores del servidor para mostrar sin perder lo ingresado. */
export interface SubmitOutcome<T> {
  formError?: string;
  fieldErrors?: Partial<Record<keyof T, string>>;
}

type Validator<T> = (values: T) => Partial<Record<keyof T, string>>;

interface UseFormOptions<T> {
  initialValues: T;
  validate: Validator<T>;
  /** Devuelve errores para mostrarlos, o nada si el envío tuvo éxito. */
  onSubmit: (values: T) => Promise<SubmitOutcome<T> | void>;
}

/**
 * Estado de formulario reutilizable:
 * - valida en el cliente antes de enviar y mueve el foco al primer campo inválido;
 * - bloquea envíos repetidos mientras se procesa;
 * - conserva los valores cuando el servidor rechaza el envío y muestra sus errores.
 */
export function useForm<T extends { [K in keyof T]: string }>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);

  const setField = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((current) => ({ ...current, [name]: value }));
    // Al corregir un campo se retira su mensaje para no mostrar errores obsoletos.
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }, []);

  const focusField = (name: keyof T) => {
    const element = formRef.current?.elements.namedItem(String(name));
    if (element instanceof HTMLElement) element.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const clientErrors = validate(values);
    const invalid = (Object.keys(clientErrors) as (keyof T)[]).filter((key) => clientErrors[key]);
    setErrors(clientErrors);
    setFormError(null);
    if (invalid.length > 0) {
      focusField(invalid[0]);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const outcome = await onSubmit(values);
      if (outcome) {
        const serverFieldErrors: Partial<Record<keyof T, string>> = outcome.fieldErrors ?? {};
        setErrors(serverFieldErrors);
        setFormError(outcome.formError ?? null);
        const firstField = (Object.keys(serverFieldErrors) as (keyof T)[]).find(
          (key) => serverFieldErrors[key],
        );
        if (firstField) focusField(firstField);
        else if (outcome.formError) requestAnimationFrame(() => formErrorRef.current?.focus());
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return {
    values,
    errors,
    formError,
    submitting,
    setField,
    setValues,
    setFormError,
    handleSubmit,
    formRef,
    formErrorRef,
  };
}
