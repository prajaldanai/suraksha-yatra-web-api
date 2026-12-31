import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const column =
  "flex flex-col justify-center px-5 *:pointer-events-auto sm:px-10 lg:min-h-dvh lg:w-1/2 lg:px-10 xl:pl-[max(2.5rem,4.5vw)]";

export function Hero() {
  return (
    <section className={`${column} min-h-[53svh] pt-5 pb-10 lg:pt-28 lg:pb-16 short:pt-20 short:pb-6`}>
      <h1 className="headline arrive text-[clamp(3.6rem,16.5vw,7rem)] lg:text-[clamp(6rem,8.6vw,10.5rem)]">
        Know what’s around the bend
      </h1>
      <p
        className="arrive mt-4 max-w-md leading-snug text-soft lg:mt-6 lg:text-xl"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        Suraksha Yatra is being built so people in Nepal can report road hazards, confirm what
        others have seen, and check a route before setting out.
      </p>
      <div
        className="arrive mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-8"
        style={{ "--i": 2 } as React.CSSProperties}
      >
        <ButtonLink href="/register">Create an account</ButtonLink>
        <Link href="#how" className="text-link">
          See how it works
        </Link>
      </div>
    </section>
  );
}

type Status = keyof typeof statuses;

const statuses = {
  reported: {
    title: "Landslide across the road",
    detail: "Reported. Waiting for others to confirm.",
  },
  verified: {
    title: "Landslide across the road",
    detail: "Verified. Other travellers saw it too.",
  },
  "on-route": {
    title: "Your route tomorrow",
    detail: "One verified hazard on the way.",
  },
};

type ChapterProps = {
  id?: string;
  title: string;
  text: string;
  status: Status;
  hint?: string; // what can be done with the picture
};

export function Chapter({ id, title, text, status, hint }: ChapterProps) {
  return (
    <section className={`${column} min-h-[82svh] py-10 lg:min-h-[150dvh]`}>
      <p className="mb-3 font-semibold text-soft">Planned feature</p>
      <h2
        id={id}
        className="headline max-w-[8em] scroll-mt-[calc(47svh+5rem)] text-[clamp(3rem,13vw,5rem)] lg:scroll-mt-[30dvh] lg:text-[clamp(4.5rem,6.6vw,7.5rem)]"
      >
        {title}
      </h2>
      <p className="mt-4 max-w-md text-soft lg:mt-6 lg:text-xl lg:leading-normal">{text}</p>
      <ExampleReport status={status} />
      {hint && <p className="mt-4 text-soft max-lg:hidden motion-reduce:hidden">{hint}</p>}
    </section>
  );
}

/** One made-up report, followed through the three chapters. Always labelled as an example. */
function ExampleReport({ status }: { status: Status }) {
  const { title, detail } = statuses[status];
  const isVerified = status === "verified";

  return (
    <div className="plate mt-7 flex max-w-sm items-center gap-4 p-5 lg:mt-9">
      <span
        className={`flex size-12 shrink-0 items-center justify-center ${isVerified ? "rounded-full bg-[#00756f] text-white" : ""}`}
      >
        {isVerified ? <Icon name="check" className="size-8" /> : <WarningSign />}
      </span>
      <div className="leading-snug">
        <p className="text-lg font-bold">{title}</p>
        <p>{detail}</p>
        <p className="mt-1 text-sm text-[#3d565e]">An example, not a real report</p>
      </div>
    </div>
  );
}

function WarningSign() {
  return (
    <svg viewBox="0 0 48 44" className="w-12" aria-hidden="true">
      <path
        d="M24 5 44 39H4Z"
        fill="white"
        stroke="var(--color-crimson)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M24 17v11M24 32v3.500" stroke="var(--color-ink)" strokeWidth="4" />
    </svg>
  );
}
