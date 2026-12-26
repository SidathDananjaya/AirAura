import { LuFactory } from "react-icons/lu";
import type { PollutantKey } from "@/types/air";
import { getAqiLevel, POLLUTANTS, pollutantSubIndex } from "@/lib/aqi";
import { formatNumber } from "@/utils/format";
import { cn } from "@/utils/cn";
import { Card, CardTitle } from "../Card";

export function PollutantsGrid({ values, index = 0 }: { values: Record<PollutantKey, number | null>; index?: number }) {
  return (
    <Card index={index} labelledBy="pollutants-title">
      <CardTitle id="pollutants-title" icon={<LuFactory className="h-4 w-4" />} aside={<span className="text-xs text-slate-500 dark:text-slate-400">µg/m³</span>}>
        Pollutants
      </CardTitle>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2">
        {POLLUTANTS.map((p, i) => {
          const value = values[p.key];
          const sub = pollutantSubIndex(p.key, value);
          const level = getAqiLevel(sub);
          const pct = sub == null ? 0 : Math.max(5, Math.min(100, (sub / 300) * 100));
          const tipId = `tip-${p.key}`;
          return (
            <li key={p.key} className="group relative">
              <div
                tabIndex={0}
                aria-describedby={tipId}
                className="glass-soft h-full cursor-help p-3 outline-none transition-colors duration-200 hover:bg-white dark:hover:bg-white/[0.07]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">{p.symbol}</p>
                  <p className="flex min-w-0 items-center gap-1 text-[0.68rem] font-medium text-slate-600 dark:text-slate-400">
                    {sub != null && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: level.color }} aria-hidden />}
                    <span className="truncate">{sub == null ? "No data" : level.short}</span>
                  </p>
                </div>
                <p className="tabular mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {formatNumber(value, value != null && value < 10 ? 1 : 0)}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08]">
                  <div
                    className="h-full origin-left animate-grow-x rounded-full"
                    style={{ width: `${pct}%`, background: level.color, animationDelay: `${450 + i * 70}ms` }}
                  />
                </div>
              </div>
              <div
                id={tipId}
                role="tooltip"
                className={cn(
                  // Anchor to the tile's inner edge so the tooltip never leaves the screen.
                  "pointer-events-none absolute bottom-[calc(100%+0.5rem)] z-30 w-56 max-w-[80vw] translate-y-1",
                  i % 2 === 0 ? "left-0" : "right-0",
                  "rounded-2xl bg-ink-900 px-4 py-3 text-xs leading-relaxed text-slate-200 opacity-0 shadow-float transition-[opacity,transform] duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-white dark:text-slate-700",
                )}
              >
                <span className="mb-1 block font-semibold text-white dark:text-slate-900">{p.name}</span>
                {p.about}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
