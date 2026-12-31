import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./Icon";

// A label, an input and an error message.
// Every normal <input> prop works, including the ones from register("...").
type TextFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  error?: string;
  valid?: boolean; // shows a tick beside the label
  endButton?: ReactNode; // optional button inside the right side of the input
};

export function TextField({
  id,
  label,
  error,
  valid,
  endButton,
  className = "",
  ...inputProps
}: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 flex items-center gap-1.5 font-semibold">
        {label}
        {valid && <Icon name="check" className="arrive size-5 text-valid" />}
      </label>

      <div className="relative">
        <input
          id={id}
          className={`text-input ${endButton ? "pr-14" : ""}`}
          aria-invalid={error ? true : false}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {endButton}
      </div>

      {/* The space is always there, so the form does not jump when a message appears. */}
      <p
        id={errorId}
        role="alert"
        className="min-h-6 pt-0.5 text-base leading-5.5 font-semibold text-error [font-stretch:88%]"
      >
        {error}
      </p>
    </div>
  );
}
