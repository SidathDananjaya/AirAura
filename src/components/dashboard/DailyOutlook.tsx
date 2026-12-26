import { LuCalendarDays } from "react-icons/lu";
import type { AirReport, PollenGroup } from "@/types/air";
import { AQI_LEVELS, aqiScalePosition, dominantPollen, getAqiLevel } from "@/lib/aqi";
import { formatDateShort, formatDay } from "@/utils/format";
import { Card, CardTitle } from "../Card";

const POLLEN_NAME: Record<PollenGroup, string> = { grass: "Grass", tree: "Tree", weed: "Weed" };

/** Gradient across the six EPA colours, matching the equal-segment scale used by aqiToFraction. */
const SCALE = `linear-gradient(to right, ${AQI_LEVELS.map((l, i) => `${l.color} ${((i + 0.5) / AQI_LEVELS.length) * 100}%`).join(", ")})`;

export function DailyOutlook({ report, index = 0, className }: { report: AirReport; index?: number; className?: string }) {
  const today = report.currentTime.slice(0, 10);

  return (
    <Card index={index} labelledBy="daily-title" className={className}>
      <CardTitle
        id="daily-title"
        icon={<LuCalendarDays className="h-4 w-4" />}
        aside={<span className="text-xs text-slate-500 dark:text-slate-400">Daily AQI range</span>}
      >
        5-day outlook
      </CardTitle>
      <ul className="space-y-1.5">
        {report.daily.map((d, i) => {
          const level = getAqiLevel(d.maxAqi);
          const lo = aqiScalePosition(d.minAqi ?? 0) * 100;
          const hi = aqiScalePosition(d.maxAqi ?? 0) * 100;
          const pollen = report.pollenAvailable ? dominantPollen(d.pollen) : null;
          const pollenText = !report.pollenAvailable
            ? "n/a"
            : !pollen
              ? "–"
              : pollen.level.step === 0
                ? "None"
                : `${POLLEN_NAME[pollen.group]} · ${pollen.level.label}`;
          return (
            <li key={d.date} className={`grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 rounded-2xl px-3 py-2.5 transition-colors hover:bg-mist-100/80 dark:hover:bg-white/[0.04] ${report.pollenAvailable ? "sm:grid-cols-[7.5rem_1fr_8rem_auto]" : "sm:grid-cols-[7.5rem_1fr_auto]"}`}>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatDay(d.date, today)}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{formatDateShort(d.date)}</p>
                {report.pollenAvailable && <p className="mt-0.5 text-[0.7rem] text-slate-600 dark:text-slate-400 sm:hidden">Pollen {pollenText}</p>}
              </div>

              <div className="relative h-2 rounded-full bg-slate-900/[0.06] dark:bg-white/[0.08]" aria-hidden>
                <div
                  className="absolute inset-y-0 origin-left animate-grow-x rounded-full"
                  style={{
                    left: `${lo}%`,
                    width: `${Math.max(hi - lo, 2)}%`,
                    backgroundImage: SCALE,
                    backgroundSize: `${(100 / Math.max(hi - lo, 2)) * 100}% 100%`,
                    backgroundPosition: `${(lo / Math.max(100 - Math.max(hi - lo, 2), 1)) * 100}% 0`,
                    animationDelay: `${500 + i * 90}ms`,
                  }}
                />
              </div>

              {report.pollenAvailable && (
              <p className="hidden text-xs text-slate-600 dark:text-slate-400 sm:block">
                Pollen: <span className="font-medium text-slate-800 dark:text-slate-200">{pollenText}</span>
              </p>
              )}

              <div className="flex items-center justify-end gap-2.5 text-right">
                <span className="hidden text-xs font-medium text-slate-600 dark:text-slate-400 min-[420px]:inline">{level.short}</span>
                <span
                  className="tabular inline-flex min-w-[3rem] items-center justify-center rounded-full px-2.5 py-1 text-sm font-semibold text-slate-900 dark:text-white"
                  style={{ background: `rgb(${level.rgb} / 0.16)`, boxShadow: `inset 0 0 0 1px rgb(${level.rgb} / 0.45)` }}
                  aria-label={`Max AQI ${d.maxAqi ?? "unknown"}, ${level.label}`}
                >
                  {d.maxAqi ?? "–"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
