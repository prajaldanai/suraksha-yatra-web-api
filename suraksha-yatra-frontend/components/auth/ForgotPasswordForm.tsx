"use client";

// Needed by class-validator and class-transformer, so it is imported first.
import "reflect-metadata";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { ForgotPasswordDto } from "@/lib/dto/forgot-password.dto";

const resolver = classValidatorResolver(ForgotPasswordDto);

export function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordDto>({
    resolver,
    mode: "onTouched", // check a field when the visitor leaves it, then on every change
    defaultValues: { email: "" },
  });

  // No email is sent in this sprint.
  function onValidSubmit() {
    alert("Ready to send to backend");
  }

  return (
    <form noValidate method="post" onSubmit={handleSubmit(onValidSubmit)}>
      <TextField
        id="forgot-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <Button type="submit" className="mt-2 w-full">
        Reset password
      </Button>
    </form>
  );
}
