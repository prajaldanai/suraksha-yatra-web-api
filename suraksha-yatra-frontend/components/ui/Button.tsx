import Link from "next/link";
import type { ComponentProps } from "react";

const styles =
  "plate-action inline-flex h-14 cursor-pointer items-center justify-between gap-5 px-6 text-lg font-bold whitespace-nowrap transition-transform duration-200 active:translate-y-0.5 short:h-13";

/** Three arrows, like the chevron boards that mark a sharp bend. */
function Chevrons() {
  return (
    <svg
      viewBox="0 0 34 16"
      className="chevrons h-4 w-auto shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${2 + i * 11} 1.500l7 6.500-7 6.500`} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </svg>
  );
}

/** The main button of every form. Extra classes are added to the style, not swapped for it. */
export function Button({ className = "", children, ...props }: ComponentProps<"button">) {
  return (
    <button className={`${styles} ${className}`} {...props}>
      {children}
      <Chevrons />
    </button>
  );
}

/** Looks like Button, but goes to another page. */
export function ButtonLink({ className = "", children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link className={`${styles} ${className}`} {...props}>
      {children}
      <Chevrons />
    </Link>
  );
}
