import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthLayout side="left" title="Back on the road" subtitle="Sign in to Suraksha Yatra.">
      <LoginForm />

      <p className="mt-4 text-soft short:mt-1">
        New here?{" "}
        <Link href="/register" className="text-link inline-block py-2">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
