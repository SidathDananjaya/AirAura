export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <defs>
          <linearGradient id="logo-sphere" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6fd3cf" />
            <stop offset="0.55" stopColor="#109ea3" />
            <stop offset="1" stopColor="#0b676c" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="14" fill="url(#logo-sphere)" />
        <ellipse cx="20" cy="20" rx="6.5" ry="14" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" />
        <path d="M6.5 16h27M6.5 24h27" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
        <ellipse cx="20" cy="20" rx="19" ry="6.5" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.3" transform="rotate(-22 20 20)" />
        <circle cx="35.5" cy="14" r="2.2" fill="#109ea3" stroke="#fff" strokeWidth="1" />
      </svg>
      <span className="hidden flex-col leading-none min-[520px]:flex">
        <span className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Air<span className="text-lagoon-600 dark:text-lagoon-300">Aura</span>
        </span>
        <span className="mt-1 hidden text-[0.68rem] font-medium text-slate-600 dark:text-slate-400 sm:block">Know your air. Breathe easy.</span>
      </span>
    </span>
  );
}
