import Link from "next/link";

const link =
  "rounded-md px-3 py-2 underline-offset-4 decoration-2 hover:underline max-lg:min-h-11 max-lg:inline-flex max-lg:items-center";

// The menu stays at the top of the landing page. Its solid plate stays readable over every
// background colour. Phones show only "Sign in"; the other links are in the footer.
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-4 top-4 z-30 flex items-center justify-end *:pointer-events-auto lg:inset-x-10 lg:top-7 short:top-5">
      <nav aria-label="Main" className="plate flex h-13 items-center px-2.5 text-base font-semibold">
        <Link href="#how" className={`${link} max-md:hidden`}>
          How it works
        </Link>
        <Link href="/login" className={link}>
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-ink px-4 py-1.5 text-white transition-colors hover:bg-[#1c4552] max-sm:hidden"
        >
          Create account
        </Link>
      </nav>
    </header>
  );
}
