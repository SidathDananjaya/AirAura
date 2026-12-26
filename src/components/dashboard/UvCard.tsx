import { LuClock, LuSun } from "react-icons/lu";
import type { AirReport } from "@/types/air";
import { getUvLevel, sunscreenWindow } from "@/lib/aqi";
import { formatHour, formatNumber } from "@/utils/format";
import { Card, CardTitle } from "../Card";

export function UvCard({ report, index = 0 }: { report: AirReport; index?: number }) {
  const uv = report.uv;
  const level = getUvLevel(uv);
  const today = report.currentTime.slice(0, 10);
  const todayMax = report.daily.find((d) => d.date === today)?.uvMax ?? null;
  const window = sunscreenWindow(report.hourly, today);
  const pct = Math.min(100, ((uv ?? 0) / 12) * 100);

  return (
    <Card index={index} labelledBy="uv-title">
      <CardTitle
        id="uv-title"
        icon={<LuSun className="h-4 w-4" />}
        aside={todayMax != null && <span className="text-xs text-slate-500 dark:text-slate-400">Peak {formatNumber(todayMax, 1)}</span>}
      >
        UV index
      </CardTitle>

      <div className="flex items-center gap-4">
        <span className="tabular font-display text-5xl font-semibold leading-none tracking-tight text-slate-900 dark:text-white">
          {uv == null ? "–" : formatNumber(uv, uv < 10 ? 1 : 0)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <span className="h-2 w-2 rounded-full" style={{ background: level.color }} aria-hidden />
            {uv == null ? "Unavailable" : level.label}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-400">{level.advice}</p>
        </div>
      </div>

      <div className="relative mt-4" aria-hidden>
        <div className="h-1.5 origin-left animate-grow-x rounded-full bg-gradient-to-r from-[#22c55e] via-[#eab308] via-40% to-[#a855f7]" />
        {uv != null && (
          <span
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink-900 shadow-md dark:border-ink-900 dark:bg-white"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>

      <p className="glass-soft mt-4 flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-200">
        <LuClock className="h-4 w-4 shrink-0 text-lagoon-700 dark:text-lagoon-300" aria-hidden />
        {window ? (
          <span>
            Sunscreen <strong className="font-semibold">{formatHour(window[0])}–{formatHour(window[1])}</strong>
          </span>
        ) : (
          <span>No sunscreen needed today</span>
        )}
      </p>
    </Card>
  );
}
