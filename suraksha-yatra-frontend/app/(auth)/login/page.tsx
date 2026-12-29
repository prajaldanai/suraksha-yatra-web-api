import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-[44px] sm:leading-[1.1]">
        Welcome back
      </h1>
      <p className="mt-3 mb-8 text-slate">
        Sign in to report road incidents and check your route before you go.
      </p>

      <LoginForm />

      <p className="mt-8 border-t border-line pt-6 text-center text-slate">
        New to Suraksha Yatra?{" "}
        <Link href="/register" className="text-link">
          Create an account
        </Link>
      </p>
    </>
  );
}
