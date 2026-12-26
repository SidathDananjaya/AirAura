import { AQI_LEVELS, aqiScalePosition } from "@/lib/aqi";
import type { CSSProperties } from "react";

/** Six-segment EPA scale with a marker that glides to the current value. */
export function AqiScale({ aqi, color }: { aqi: number | null; color: string }) {
  const pos = aqiScalePosition(aqi) * 100;
  return (
    <div aria-hidden>
      <div className="relative">
        <div className="flex h-2 gap-1">
          {AQI_LEVELS.map((l, i) => (
            <span
              key={l.key}
              className="flex-1 origin-left animate-grow-x rounded-full"
              style={{ background: l.color, opacity: 0.9, animationDelay: `${250 + i * 70}ms` }}
            />
          ))}
        </div>
        <span
          className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 animate-slide-to rounded-full border-[3px] border-white bg-white shadow-float dark:border-ink-900"
          style={{ "--to": `${pos}%`, left: `${pos}%`, animationDelay: "500ms", boxShadow: `0 0 0 3px ${color}55, 0 6px 16px -4px ${color}` } as CSSProperties}
        >
          <span className="absolute inset-[3px] rounded-full" style={{ background: color }} />
        </span>
      </div>
      <div className="mt-2 flex justify-between text-[0.65rem] font-medium text-slate-500 dark:text-slate-400">
        <span>0</span>
        <span>50</span>
        <span>100</span>
        <span>150</span>
        <span>200</span>
        <span>300</span>
        <span>500</span>
      </div>
    </div>
  );
}
