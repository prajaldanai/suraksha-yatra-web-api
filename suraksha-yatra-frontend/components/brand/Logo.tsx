// Brand mark: a roadside kilometre stone with a route line.
export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="0 0 40 44" className="h-11 w-10" aria-hidden="true">
        <path d="M4 20C4 9 11 2 20 2s16 7 16 18v22H4Z" fill="#17212b" />
        <path d="M4 20C4 9 11 2 20 2s16 7 16 18Z" fill="#f2b01e" />
        <path
          d="M16 42c0-8 10-7 10-13s-7-4-7-9"
          fill="none"
          stroke="#f7f5f0"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col">
        <span className="font-display text-xl leading-tight font-bold tracking-tight">
          Suraksha Yatra
        </span>
        <span lang="ne" className="font-nepali text-sm leading-tight text-slate">
          सुरक्षा यात्रा
        </span>
      </span>
    </span>
  );
}
