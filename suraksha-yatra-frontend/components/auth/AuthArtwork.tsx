// Original illustration: a mountain road at dusk, drawn with SVG.
// Used by every account page through app/(auth)/layout.tsx.

const steps = [
  { title: "Report", text: "Share what you see on the road." },
  { title: "Verify", text: "Reports are checked before being trusted." },
  { title: "Travel safely", text: "Check your route before you leave." },
];

// Where the numbered markers stand beside the road (same order as the steps).
const markers = [
  { x: 610, y: 690 },
  { x: 255, y: 578 },
  { x: 452, y: 482 },
];

const roadCentre = "M320 900C340 805 610 770 600 680S305 630 315 570S440 522 412 470";

export function AuthArtwork() {
  return (
    <aside className="flex h-44 shrink-0 flex-col bg-asphalt text-white sm:h-60 lg:sticky lg:top-0 lg:h-dvh">
      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 800 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#101b2b" />
              <stop offset="0.28" stopColor="#2b4560" />
              <stop offset="0.45" stopColor="#c98466" />
              <stop offset="0.54" stopColor="#f6c56a" />
            </linearGradient>
            <mask id="road-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="900">
              <path
                d={roadCentre}
                pathLength="1"
                fill="none"
                stroke="white"
                strokeWidth="20"
                className="road-reveal"
              />
            </mask>
          </defs>

          <rect width="800" height="900" fill="url(#sky)" />
          <circle cx="590" cy="385" r="42" fill="#ffe2a1" />

          {/* Far snow peaks, including a fishtail summit */}
          <path
            d="M0 455 70 395 118 420 205 318 262 385 300 352 352 270 372 312 392 282 468 405 520 372 585 430 668 345 735 410 800 372V520H0Z"
            fill="#6f7f9d"
          />
          <path
            d="M205 318 238 357 222 352 208 368 196 345 172 357ZM352 270 372 312 392 282 424 334 404 326 390 345 372 330 356 342 342 318 322 317ZM668 345 705 381 686 376 673 390 660 372 638 378Z"
            fill="#fbeee0"
          />

          {/* Hills, from far to near */}
          <path
            d="M0 440C90 405 165 455 250 440S405 480 500 445 690 400 800 440V600H0Z"
            fill="#45627a"
          />
          <path d="M0 468C110 440 230 500 390 468S650 450 800 488V640H0Z" fill="#2f5d4a" />
          <path d="M0 500C140 480 260 505 400 470 540 505 670 480 800 510V900H0Z" fill="#24483b" />

          {/* Terraced fields */}
          <g fill="none" stroke="#3f7259" strokeWidth="3" strokeLinecap="round">
            <path d="M20 560c60-22 130-18 190 4M0 600c70-26 160-20 230 8M0 644c80-24 150-16 212 10" />
            <path d="M520 530c80-18 170-10 250 14M560 565c70-16 150-8 232 16M640 615c50-12 100-6 160 14" />
          </g>

          {/* Road */}
          <path
            d="M120 900C200 780 560 760 540 680S270 640 285 570S430 520 408 470H416C460 525 345 535 345 570S640 590 660 680S470 830 520 900Z"
            fill="#1b2430"
            stroke="#e9e2d2"
            strokeWidth="3"
          />
          <path
            d={roadCentre}
            fill="none"
            stroke="#f2b01e"
            strokeWidth="6"
            strokeDasharray="20 16"
            mask="url(#road-mask)"
          />

          {/* Foreground slopes */}
          <path d="M0 700C90 690 190 760 205 900H0Z" fill="#17332a" />
          <path d="M800 650C690 680 610 800 590 900H800Z" fill="#17332a" />

          {/* Pine trees */}
          <g fill="#102820">
            <path d="m70 640 28 78H42ZM118 676l24 66H94ZM738 590l30 84h-60ZM696 640l22 62h-44Z" />
            <path d="m46 700 34 92H12ZM765 650l32 90h-64Z" />
          </g>

          {/* Kilometre stone */}
          <g transform="translate(180 628)" className="hidden lg:block">
            <path d="M0 26C0 10 12 0 27 0s27 10 27 26v54H0Z" fill="#f7f5f0" />
            <path d="M0 26C0 10 12 0 27 0s27 10 27 26Z" fill="#f2b01e" />
            <path d="M13 44h28M17 58h20" stroke="#17212b" strokeWidth="5" strokeLinecap="round" />
          </g>

          {markers.map((marker, index) => (
            <g
              key={index}
              className="road-marker hidden lg:block"
              style={{ animationDelay: `${0.4 + index * 0.5}s` }}
            >
              <g transform={`translate(${marker.x} ${marker.y})`}>
                <path d="M0 0C-7-13-22-22-22-38a22 22 0 1 1 44 0C22-22 7-13 0 0Z" fill="#f2b01e" />
                <text y="-31" textAnchor="middle" fontSize="21" fontWeight="700" fill="#17212b">
                  {index + 1}
                </text>
              </g>
            </g>
          ))}
        </svg>

        {/* Headline with a soft shade behind it; smaller on short laptop screens */}
        <div className="relative hidden bg-linear-to-b from-asphalt via-asphalt/70 to-transparent p-12 pb-20 lg:block [@media(max-height:760px)]:p-8 [@media(max-height:760px)]:pb-10">
          <p className="max-w-[13ch] font-display text-5xl leading-[1.08] font-bold tracking-tight xl:text-6xl [@media(max-height:760px)]:max-w-none [@media(max-height:760px)]:text-4xl">
            Know the road before you go.
          </p>
        </div>
      </div>

      {/* How the app works, shown on large screens only */}
      <ol className="hidden grid-cols-3 gap-5 px-12 py-7 lg:grid">
        {steps.map((step, index) => (
          <li key={step.title} className="border-t-2 border-marigold pt-3">
            <p className="font-display text-lg font-bold">
              {index + 1}. {step.title}
            </p>
            <p className="mt-1 text-sm text-white/80">{step.text}</p>
          </li>
        ))}
      </ol>
    </aside>
  );
}
