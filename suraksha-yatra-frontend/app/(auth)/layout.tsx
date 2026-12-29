import Link from "next/link";
import { AuthArtwork } from "@/components/auth/AuthArtwork";
import { Logo } from "@/components/brand/Logo";

// Shared shell for the account pages (login now; register and forgot password later).
// Small screens: artwork banner on top, form below.
// Large screens: form on the left, artwork on the right.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(460px,44%)_1fr]">
      <div className="order-last flex flex-1 flex-col px-6 py-7 sm:px-10 lg:order-first lg:px-14 lg:py-9">
        <header>
          <Link href="/" className="inline-block rounded-md">
            <Logo />
          </Link>
        </header>

        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-9">
          {children}
        </main>

        <footer className="text-center text-sm text-slate lg:text-left">
          Community reports are informational. Always check current road conditions.
        </footer>
      </div>

      <AuthArtwork />
    </div>
  );
}
