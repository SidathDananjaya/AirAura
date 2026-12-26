import type { ReactNode } from "react";
import { LuDroplets, LuSun, LuThermometer } from "react-icons/lu";
import type { AirReport } from "@/types/air";
import { getAqiLevel } from "@/lib/aqi";
import { formatNumber } from "@/utils/format";
import { cn } from "@/utils/cn";

function Bubble({ icon, value, unit, label, className, delay }: { icon: ReactNode; value: string; unit?: string; label: string; className: string; delay: number }) {
  return (
    <div className={cn("absolute animate-pop", className)} style={{ animationDelay: `${delay}ms` }}>
      <div
        className="grid h-[6.75rem] w-[6.75rem] animate-float place-items-center rounded-full border border-white/80 bg-white/[0.88] text-center shadow-float backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/75"
        style={{ animationDelay: `${delay * 2}ms` }}
      >
        <div>
          <span className="mx-auto grid h-7 w-7 place-items-center rounded-full bg-lagoon-500/12 text-lagoon-700 dark:text-lagoon-300">{icon}</span>
          <p className="tabular mt-1 font-display text-xl font-semibold leading-none text-slate-900 dark:text-white">
            {value}
            {unit && <span className="ml-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{unit}</span>}
          </p>
          <p className="mt-1 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  );
}

/** Content glued to the globe pin: a city label, plus floating metric bubbles on large screens. */
export function PinOverlay({ name, report, arrived }: { name: string; report: AirReport | null; arrived: boolean }) {
  const level = getAqiLevel(report?.usAqi ?? null);

  return (
    <div className="relative">
      <div
        className={cn(
          "absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/80 bg-white/85 py-1.5 pl-1.5 pr-4 shadow-float backdrop-blur-xl transition-[opacity,transform] duration-500 dark:border-white/10 dark:bg-ink-900/80",
          arrived ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <span className="tabular grid h-8 min-w-8 place-items-center rounded-full px-1.5 text-sm font-bold text-white" style={{ background: level.color }}>
          {report?.usAqi ?? "…"}
        </span>
        <span className="text-sm font-semibold text-slate-900 dark:text-white">{name}</span>
        {report && <span className="text-xs text-slate-600 dark:text-slate-400">{level.short}</span>}
      </div>

      {arrived && report && (
        <div className="hidden lg:block">
          <Bubble
            className="-left-[15rem] -top-[10rem]"
            delay={250}
            icon={<LuThermometer className="h-4 w-4" />}
            value={report.temperature != null ? `${Math.round(report.temperature)}` : "–"}
            unit="°C"
            label="Temperature"
          />
          <Bubble
            className="left-[7rem] -top-[13rem]"
            delay={400}
            icon={<LuDroplets className="h-4 w-4" />}
            value={formatNumber(report.pollutants.pm2_5, 0)}
            unit="µg"
            label="PM2.5"
          />
          <Bubble
            className="left-[9rem] top-[2.5rem]"
            delay={550}
            icon={<LuSun className="h-4 w-4" />}
            value={report.uv == null ? "–" : formatNumber(report.uv, 1)}
            label="UV index"
          />
        </div>
      )}
    </div>
  );
}
