"use client";

import { useState } from "react";
import { TextField, type TextFieldProps } from "@/components/ui/TextField";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailing">;

/** Campo de contraseña con botón accesible para mostrar u ocultar el texto. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? `Ocultar ${props.label.toLowerCase()}` : `Mostrar ${props.label.toLowerCase()}`}
          aria-pressed={visible}
          className="grid size-9 place-items-center rounded-lg text-fog-400 hover:bg-night-700 hover:text-fog-100"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
}
