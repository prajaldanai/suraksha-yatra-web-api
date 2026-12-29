import type { ComponentProps, ReactNode } from "react";

// A label, an input and its error message.
// Every normal <input> prop works, including the ones from register("...").
type TextFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  error?: string;
  endButton?: ReactNode; // optional button inside the right side of the input
};

export function TextField({ id, label, error, endButton, ...inputProps }: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          className={endButton ? "text-input pr-14" : "text-input"}
          aria-invalid={error ? true : false}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {endButton}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-brick">
          {error}
        </p>
      )}
    </div>
  );
}
