import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthLayout
      side="right"
      title="Join the journey"
      subtitle="Create your account. With each field you finish, the morning gets lighter."
    >
      <RegisterForm />

      <p className="mt-4 text-soft short:mt-1">
        Already have an account?{" "}
        <Link href="/login" className="text-link inline-block py-2">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
