import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Forgot password" };

// The road comes in from the left, makes a U-turn around the form and goes back.
// The way back is the link to the login page.
export default function ForgotPasswordPage() {
  return (
    <div data-scene="haze" className="flex min-h-dvh flex-col bg-ground">
      <header className="px-4 pt-4 lg:px-10 lg:pt-7 short:pt-5">
        <Logo />
      </header>

      <ViewTransition enter="page" exit="page" default="none">
        <main className="relative my-auto mr-4 max-w-2xl py-6 lg:mr-[7vw] lg:max-w-none">
          <div className="u-turn" aria-hidden="true" />

          <div className="relative py-[var(--road)] pr-[calc(var(--road)+1rem)] pl-5 sm:pl-10 lg:pr-[calc(var(--road)+7vw)] lg:pl-[max(2.5rem,7vw)]">
            <div className="grid gap-x-16 py-9 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-20 short:py-14">
              <div>
                <h1 className="headline text-[clamp(3rem,13vw,4.5rem)] lg:text-[clamp(5rem,8vw,9rem)]">
                  Forgot your password?
                </h1>
                <p className="mt-4 mb-6 max-w-sm text-soft lg:mt-7 lg:mb-0">
                  It happens. Enter your email address to start again.
                </p>
              </div>
              <ForgotPasswordForm />
            </div>
          </div>

          <Link
            href="/login"
            className="absolute bottom-6 left-5 flex h-[var(--road)] items-center gap-3 text-lg font-bold text-white underline-offset-4 decoration-2 hover:underline focus-visible:outline-white sm:left-10 lg:left-[max(2.5rem,7vw)] lg:text-xl"
          >
            <span className="flex items-center gap-3 bg-ink pr-4">
              <Icon name="arrowLeft" className="size-6 text-marigold" />
              Back to sign in
            </span>
          </Link>
        </main>
      </ViewTransition>
    </div>
  );
}
