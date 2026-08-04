export function Logo({ size = 40, showText = false }: { size?: number; showText?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ohs-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.55 0.2 264)" />
            <stop offset="100%" stopColor="oklch(0.66 0.18 288)" />
          </linearGradient>
        </defs>
        <path
          d="M24 2.5 6 9.2v14.4c0 10.9 7.3 19.6 18 22.9 10.7-3.3 18-12 18-22.9V9.2L24 2.5Z"
          fill="url(#ohs-g)"
        />
        <path
          d="M24 7 10.5 12v11.6c0 8.6 5.6 15.5 13.5 18.3 7.9-2.8 13.5-9.7 13.5-18.3V12L24 7Z"
          fill="white"
          fillOpacity="0.14"
        />
        <path
          d="M15 30V17.5l9 5 9-5V30"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="33.5" r="2" fill="white" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <div className="font-display text-[15px] font-extrabold tracking-tight">
            Oxford High School
          </div>
          <div className="text-[11px] font-medium text-muted-foreground">Unified ERP Platform</div>
        </div>
      )}
    </div>
  );
}
