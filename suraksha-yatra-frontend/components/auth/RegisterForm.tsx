"use client";

// Needed by class-validator and class-transformer, so it is imported first.
import "reflect-metadata";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useRoadProgress } from "@/components/auth/AuthStage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { RegisterDto } from "@/lib/dto/register.dto";

const resolver = classValidatorResolver(RegisterDto);
const fields = ["name", "email", "password", "confirmPassword"] as const;

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm<RegisterDto>({
    resolver,
    mode: "onTouched", // check a field when the visitor leaves it, then on every change
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  // A field is finished when it was filled in, left, and has no error.
  const isDone = (field: keyof RegisterDto) =>
    Boolean(touchedFields[field] && dirtyFields[field] && !errors[field]);
  useRoadProgress(fields.filter(isDone).length, fields.length);

  // Nothing is sent or saved. The form is cleared, then the dashboard page opens.
  function onValidSubmit() {
    alert("Ready to send to backend");
    reset();
    router.push("/dashboard");
  }

  return (
    <form noValidate method="post" onSubmit={handleSubmit(onValidSubmit)}>
      <TextField
        id="register-name"
        label="Full name"
        autoComplete="name"
        error={errors.name?.message}
        valid={isDone("name")}
        {...register("name")}
      />

      <TextField
        id="register-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        valid={isDone("email")}
        {...register("email")}
      />

      <div className="grid gap-x-4 sm:grid-cols-2">
        {/* "deps" re-checks Confirm password whenever Password changes. */}
        <PasswordField
          id="register-password"
          label="Password"
          autoComplete="new-password"
          placeholder="6 to 64 characters"
          error={errors.password?.message}
          valid={isDone("password")}
          {...register("password", { deps: ["confirmPassword"] })}
        />

        <PasswordField
          id="register-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          valid={isDone("confirmPassword")}
          {...register("confirmPassword")}
        />
      </div>

      <Button type="submit" className="mt-3 w-full sm:w-auto sm:min-w-64 short:mt-2">
        Create account
      </Button>
    </form>
  );
}
