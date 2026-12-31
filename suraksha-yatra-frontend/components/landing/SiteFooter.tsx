import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

const links = [
  { href: "#how", label: "How it works" },
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create an account" },
];

const credit = "underline underline-offset-2";

export function SiteFooter() {
  return (
    <footer data-scene="night" className="relative isolate overflow-hidden bg-ground">
      {/* Decoration: the hills of Sindhuli and the snow peaks in the first light. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] sm:h-[38rem] lg:h-[52rem]">
        <Image
          src="/images/landing/himalaya.avif"
          alt=""
          fill
          unoptimized // already compressed, see README
          className="object-cover object-[60%_20%]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ground via-ground/45 via-45% to-ground/5" />
      </div>

      <div className="mx-auto max-w-[120rem] px-5 pt-32 pb-8 sm:px-10 sm:pt-44 lg:pt-72 xl:px-[max(2.5rem,4.5vw)]">
        <p
          lang="ne"
          className="text-[24vw] leading-[1.35] font-extrabold whitespace-nowrap 2xl:text-[25rem]"
        >
          शुभ यात्रा
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <p className="max-w-sm text-xl leading-snug lg:text-2xl">
            Shubha yatra: have a good journey. Yours can start with an account.
          </p>
          <ButtonLink href="/register">Create an account</ButtonLink>
        </div>

        <div className="mt-20 flex flex-wrap justify-between gap-x-16 gap-y-8 border-t border-text/40 pt-6 lg:mt-28">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              {links.map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="inline-block py-2 font-semibold decoration-2 underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="max-w-2xl text-sm text-soft">
            A university project, still in development. The moving pictures are computer made: the
            hills and the road follow real data of the BP Highway in Sindhuli, but plants, walls and
            the landslide are imagined, and every report shown is an example. Elevation: SRTM. Road ©{" "}
            <a href="https://www.openstreetmap.org/copyright" className={credit}>
              OpenStreetMap contributors
            </a>
            . Contains modified Copernicus Sentinel data 2020. Truck model by{" "}
            <a
              href="https://sketchfab.com/3d-models/tata-2515-be4e08a68a0441f8a41619c3abd73a3a"
              className={credit}
            >
              danieljorge435
            </a>{" "}
            and jeep model by{" "}
            <a
              href="https://sketchfab.com/3d-models/indian-car-scorpio-3d-model-for-free-4905188a9985423db9c9b67ec97a7c29"
              className={credit}
            >
              Gouravsuthar
            </a>
            , both{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" className={credit}>
              CC BY 4.0
            </a>
            , modified.
          </p>
        </div>
      </div>
    </footer>
  );
}
