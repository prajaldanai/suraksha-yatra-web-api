import { ViewTransition, type ReactNode } from "react";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  side: "left" | "right"; // where the form stands on wide screens
  children: ReactNode;
};

// The heading and form column of login and registration. It stands beside the picture of
// the road on wide screens and below it on small ones.
export function AuthLayout({ title, subtitle, side, children }: AuthLayoutProps) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main
        className={`mx-auto w-full max-w-[34rem] px-5 pt-6 pb-10 sm:px-6 lg:my-auto lg:max-w-[37rem] lg:px-10 lg:pt-28 lg:pb-8 short:pt-22 short:pb-5 ${
          side === "left" ? "lg:ml-0 xl:ml-[3vw]" : "lg:mr-0 xl:mr-[3vw]"
        }`}
      >
        <h1 className="headline text-[clamp(3.25rem,13vw,4.5rem)] lg:text-[clamp(4.5rem,6.6vw,7rem)] short:text-7xl">
          {title}
        </h1>
        <p className="mt-4 mb-6 max-w-md text-soft lg:mt-6 short:mt-3 short:mb-3">{subtitle}</p>
        {children}
      </main>
    </ViewTransition>
  );
}
