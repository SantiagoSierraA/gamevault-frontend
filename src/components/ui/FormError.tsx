import type { ReactNode, Ref } from "react";
import { Alert } from "@/components/ui/Alert";

interface FormErrorProps {
  message: string | null;
  title?: string;
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Error general de un formulario; recibe el foco tras un envío fallido. */
export function FormError({ message, title, action, ref }: FormErrorProps) {
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      {message ? (
        <Alert tone="error" title={title} action={action}>
          {message}
        </Alert>
      ) : null}
    </div>
  );
}
