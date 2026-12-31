"use client";

// Needed by class-validator and class-transformer, so it is imported first.
import "reflect-metadata";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRoadProgress } from "@/components/auth/AuthStage";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { LoginDto } from "@/lib/dto/login.dto";

// The resolver checks the form values against the rules in LoginDto.
const resolver = classValidatorResolver(LoginDto);

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm<LoginDto>({
    resolver,
    mode: "onTouched", // check a field when the visitor leaves it, then on every change
    defaultValues: { email: "", password: "" },
  });

  // A field is finished when it was filled in, left, and has no error.
  const isDone = (field: keyof LoginDto) =>
    Boolean(touchedFields[field] && dirtyFields[field] && !errors[field]);
  useRoadProgress(Number(isDone("email")) + Number(isDone("password")), 2);

  // Runs only when every rule passes. The backend is connected in a later sprint.
  function onValidSubmit() {
    alert("Ready to send to backend");
  }

  return (
    // noValidate: only our own messages are shown.
    // method="post": keeps the password out of the address bar if JavaScript has not loaded yet.
    <form noValidate method="post" onSubmit={handleSubmit(onValidSubmit)}>
      <TextField
        id="login-email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        valid={isDone("email")}
        {...register("email")}
      />

      <PasswordField
        id="login-password"
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        valid={isDone("password")}
        {...register("password")}
      />

      <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-4 short:mt-2">
        <Button type="submit" className="w-full sm:w-auto sm:min-w-52">
          Sign in
        </Button>
        <Link href="/forgot-password" className="text-link py-2">
          Forgot password?
        </Link>
      </div>
    </form>
  );
}
