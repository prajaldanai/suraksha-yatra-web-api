import Image from "next/image";
import Link from "next/link";
import logo from "@/public/images/branding/suraksha-yatra-mark.png";

// The logo on a white road sign, linking to the landing page.
// The white plate keeps the navy and teal mark clear on every background.
export function Logo() {
  return (
    <Link href="/" className="plate inline-flex h-13 items-center gap-2 pr-4 pl-3">
      <Image src={logo} alt="" sizes="64px" loading="eager" className="size-8" />
      <span className="text-xl leading-none font-extrabold tracking-tight [font-stretch:84%]">
        Suraksha Yatra
      </span>
    </Link>
  );
}
