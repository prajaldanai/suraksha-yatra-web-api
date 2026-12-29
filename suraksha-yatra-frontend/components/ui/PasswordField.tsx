"use client";

import { useState, type ComponentProps } from "react";
import { TextField } from "./TextField";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "endButton">;

// A TextField with a button that shows or hides the password.
export function PasswordField(props: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const toggleButton = (
    <button
      type="button" // stops the button from submitting the form
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-0 flex w-13 cursor-pointer items-center justify-center rounded-xl text-slate hover:text-asphalt"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {showPassword && <path d="M4 4l16 16" />}
      </svg>
    </button>
  );

  return <TextField {...props} type={showPassword ? "text" : "password"} endButton={toggleButton} />;
}
