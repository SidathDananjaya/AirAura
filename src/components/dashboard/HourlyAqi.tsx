import { useId } from "react";
import { LuClock, LuSparkles } from "react-icons/lu";
import type { AirReport, HourlyPoint } from "@/types/air";
import { AQI_LEVELS, bestHour, getAqiLevel, nextHours } from "@/lib/aqi";
import { formatHour } from "@/utils/format";
import { cn } from "@/utils/cn";
import { Card, CardTitle } from "../Card";

const W = 1000;
const H = 200;
const PAD_TOP = 24;
const PAD_BOTTOM = 16;

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function TrendChart({ hours, best }: { hours: HourlyPoint[]; best: HourlyPoint | null }) {
  const gid = useId().replace(/:/g, "");
  const values = hours.map((h) => h.aqi ?? 0);
  const lo = Math.max(0, Math.min(...values) - 12);
  const hi = Math.max(...values) + 12;
  const x = (i: number) => (i / Math.max(1, hours.length - 1)) * W;
  const y = (v: number) => PAD_TOP + (1 - (v - lo) / (hi - lo)) * (H - PAD_TOP - PAD_BOTTOM);
  const pts = hours.map((h, i) => [x(i), y(h.aqi ?? 0)] as [number, number]);
  const line = smoothPath(pts);
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;

  // Hard colour bands so the line changes colour exactly at EPA thresholds.
  const stops: { offset: number; color: string }[] = [];
  for (const level of [...AQI_LEVELS].reverse()) {
    const top = Math.min(level.max, hi);
    const bottom = Math.max(level.min - 1, lo);
    if (top <= bottom) continue;
    const o1 = (y(top) / H) * 100;
    const o2 = (y(bottom) / H) * 100;
    stops.push({ offset: o1, color: level.color }, { offset: o2, color: level.color });
  }
  const bestIdx = best ? hours.findIndex((h) => h.time === best.time) : -1;
  const now = getAqiLevel(hours[0]?.aqi ?? null);

  return (
    <div className="relative h-44 sm:h-52" aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${gid}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={now.color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={now.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="stroke-slate-900/[0.06] dark:stroke-white/[0.07]" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill={`url(#${gid}-area)`} className="animate-rise" style={{ animationDelay: "700ms" }} />
      </svg>

      {/* The line has its own layer so it can be wiped in with clip-path. Animating a dash instead
          cuts the line short on wide screens: non-scaling-stroke measures dashes in screen pixels. */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full animate-draw overflow-visible"
        style={{ animationDelay: "300ms" }}
      >
        <defs>
          <linearGradient id={`${gid}-line`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
            {stops.map((s, i) => (
              <stop key={i} offset={`${s.offset}%`} stopColor={s.color} />
            ))}
          </linearGradient>
        </defs>
        <path d={line} fill="none" stroke={`url(#${gid}-line)`} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* Now marker */}
      <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: 0, top: `${(pts[0][1] / H) * 100}%` }}>
        <span className="block h-3.5 w-3.5 rounded-full border-[3px] border-white shadow-md dark:border-ink-900" style={{ background: now.color }} />
      </span>

      {/* Best hour marker with floating label */}
      {bestIdx >= 0 && best && (
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(pts[bestIdx][0] / W) * 100}%`, top: `${(pts[bestIdx][1] / H) * 100}%` }}
        >
          {/* Animated separately: the pop keyframes set transform, which would undo the centring above. */}
          <span className="relative block animate-pop" style={{ animationDelay: "1.6s" }}>
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-lagoon-500/50" />
            <span className="relative block h-4 w-4 rounded-full border-[3px] border-white bg-lagoon-500 shadow-md dark:border-ink-900" />
            <span
              className={cn(
                "absolute bottom-[calc(100%+0.5rem)] whitespace-nowrap rounded-full bg-ink-900 px-3 py-1 text-xs font-semibold text-white shadow-float dark:bg-white dark:text-ink-950",
                bestIdx > hours.length * 0.8 ? "right-0" : bestIdx < hours.length * 0.15 ? "left-0" : "left-1/2 -translate-x-1/2",
              )}
            >
              Best · {formatHour(best.time)} · {best.aqi}
            </span>
          </span>
        </span>
      )}
    </div>
  );
}

export function HourlyAqi({ report, index = 0 }: { report: AirReport; index?: number }) {
  const hours = nextHours(report.hourly, report.currentTime, 24);
  const best = bestHour(hours);
  const bestIsNow = best != null && best.time === hours[0]?.time;

  return (
    <Card index={index} labelledBy="hourly-title">
      <CardTitle
        id="hourly-title"
        icon={<LuClock className="h-4 w-4" />}
        aside={
          best && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-lagoon-500/10 px-3 py-1.5 text-xs font-semibold text-lagoon-800 dark:bg-lagoon-400/10 dark:text-lagoon-200">
              <LuSparkles className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Best time for a walk:</span>
              <span className="sm:hidden">Best:</span> {bestIsNow ? "right now" : formatHour(best.time)}
            </p>
          )
        }
      >
        Next 24 hours
      </CardTitle>

      {hours.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">Hourly forecast isn&apos;t available right now.</p>
      ) : (
        <>
          <TrendChart hours={hours} best={best} />
          <div tabIndex={0} role="region" aria-label="Hourly AQI forecast, scroll horizontally" className="scroll-fade-x no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
            <ol className="flex snap-x gap-1.5 pb-1">
              {hours.map((h, i) => {
                const level = getAqiLevel(h.aqi);
                const isBest = best?.time === h.time;
                return (
                  <li
                    key={h.time}
                    className={cn(
                      "flex w-[3.6rem] shrink-0 snap-start flex-col items-center rounded-2xl px-1 py-2.5 transition-colors",
                      isBest ? "bg-ink-900 text-white dark:bg-white dark:text-ink-950" : "glass-soft",
                    )}
                    aria-label={`${i === 0 ? "Now" : formatHour(h.time)}: AQI ${h.aqi ?? "unknown"}, ${level.label}${isBest ? ", best hour" : ""}`}
                  >
                    <span className={cn("text-[0.68rem] font-medium", isBest ? "text-white/80 dark:text-ink-950/70" : "text-slate-600 dark:text-slate-400")}>
                      {i === 0 ? "Now" : formatHour(h.time)}
                    </span>
                    <span className="my-1.5 h-1.5 w-1.5 rounded-full" style={{ background: level.color }} aria-hidden />
                    <span className={cn("tabular text-sm font-semibold", !isBest && "text-slate-900 dark:text-white")}>{h.aqi ?? "–"}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </>
      )}
    </Card>
  );
}
