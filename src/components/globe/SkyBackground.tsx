/**
 * Static sky behind the globe: a soft blue-mist gradient in light mode,
 * deep space with twinkling stars in dark mode, plus a faint halo tinted
 * with the current AQI colour (the "aura").
 */

// Deterministic pseudo-random stars, so server and client render the same markup.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rand = seeded(42);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * 100,
  y: rand() * 100,
  size: rand() < 0.85 ? 1 : 2,
  delay: rand() * 6,
  duration: 3 + rand() * 5,
}));

export function SkyBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Light sky */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#c9d9e8_0%,#dbe6f0_38%,#eaf0f5_70%,#f3f6f9_100%)] transition-opacity duration-700 dark:opacity-0" />
      <div className="absolute -left-[10%] top-[6%] h-[38vh] w-[60vw] animate-drift rounded-full bg-white/50 blur-3xl dark:opacity-0" />
      <div className="absolute -right-[15%] top-[30%] h-[30vh] w-[50vw] animate-drift rounded-full bg-white/40 blur-3xl [animation-delay:-14s] dark:opacity-0" />

      {/* Dark space */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#13213d_0%,#0a1220_45%,#050a14_100%)] opacity-0 transition-opacity duration-700 dark:opacity-100" />
      <div className="absolute inset-0 opacity-0 transition-opacity duration-700 dark:opacity-100">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="absolute animate-twinkle rounded-full bg-white"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
      </div>

      {/* AQI aura halo behind the globe */}
      <div
        className="absolute left-1/2 top-[52%] h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 transition-[background] duration-1000 dark:opacity-30 max-lg:top-[30%]"
        style={{ background: "radial-gradient(closest-side, var(--aura-color, #109ea3), transparent)" }}
      />
    </div>
  );
}
