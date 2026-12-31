"use client";

import { useState, type ComponentProps } from "react";
import { Icon } from "./Icon";
import { TextField } from "./TextField";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "endButton">;

// A TextField with a button that shows or hides the password.
export function PasswordField(props: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const toggleButton = (
    <button
      type="button" // stops the button from submitting the form
      onClick={() => setShowPassword(!showPassword)}
      aria-label={`${showPassword ? "Hide" : "Show"} ${props.label.toLowerCase()}`}
      className="absolute inset-y-0 right-0 flex w-13 cursor-pointer items-center justify-center rounded-[0.625rem] text-soft transition-colors hover:text-text"
    >
      <Icon name={showPassword ? "eyeOff" : "eye"} className="size-6" />
    </button>
  );

  return (
    <TextField {...props} type={showPassword ? "text" : "password"} endButton={toggleButton} />
  );
}
