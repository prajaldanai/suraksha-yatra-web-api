import Image from "next/image";
import Link from "next/link";
import logo from "@/public/images/branding/suraksha-yatra-mark.png";

// A small way back to the landing page, used on login and registration.
// The white circle keeps the navy and teal mark clear on every background.
export function HomeButton() {
  return (
    <Link href="/" className="home-button arrive">
      <span className="grid size-8 place-items-center rounded-full bg-white">
        <Image src={logo} alt="" sizes="48px" loading="eager" className="size-6" />
      </span>
      Home
    </Link>
  );
}
