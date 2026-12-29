"use client";

// Needed by class-validator and class-transformer, so it is imported first.
import "reflect-metadata";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { LoginDto } from "@/lib/dto/login.dto";

// The resolver checks the form values against the rules in LoginDto.
const resolver = classValidatorResolver(LoginDto);

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>({
    resolver,
    defaultValues: { email: "", password: "" },
  });

  // Runs only when every rule passes. The backend is connected in a later sprint.
  function onValidSubmit() {
    alert("Ready to send to backend");
  }

  return (
    // noValidate turns off the browser's popups so only our messages are shown.
    <form noValidate onSubmit={handleSubmit(onValidSubmit)} className="flex flex-col gap-5">
      <TextField
        id="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        error={errors.password?.message}
        {...register("password")}
      />

      <Link href="/forgot-password" className="text-link -mt-1 self-end text-sm">
        Forgot password?
      </Link>

      <button type="submit" className="btn-primary">
        Sign in
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
