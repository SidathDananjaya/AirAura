"use client";

import { LuMapPin, LuThermometer, LuWind } from "react-icons/lu";
import type { AirReport, Place } from "@/types/air";
import { dominantPollutant, getAqiLevel, weatherLabel } from "@/lib/aqi";
import { useCountUp } from "@/hooks/useCountUp";
import { useNow } from "@/hooks/useNow";
import { formatHour, formatNumber, formatPlaceClock } from "@/utils/format";
import { Card } from "../Card";
import { AqiScale } from "./AqiScale";

export function AqiHero({ place, report, index = 0 }: { place: Place; report: AirReport; index?: number }) {
  const aqi = report.usAqi ?? 0;
  const level = getAqiLevel(report.usAqi);
  const shown = useCountUp(aqi);
  const now = useNow();
  const clock = now ? formatPlaceClock(now, report.timezone) : null;
  const main = dominantPollutant(report.pollutants);
  const region = [place.admin1, place.country].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
  const weather = weatherLabel(report.weatherCode);

  return (
    <Card index={index} labelledBy="hero-title" className="overflow-hidden">
      {/* Level-tinted wash in the corner */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full opacity-40 blur-2xl dark:opacity-30"
        style={{ background: `radial-gradient(closest-side, ${level.color}, transparent)` }}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full" style={{ background: level.color }} />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: level.color }} />
            </span>
            Live air quality
          </p>
          <span className="tabular rounded-full bg-slate-900/[0.05] px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-white/[0.07] dark:text-slate-300" suppressHydrationWarning>
            {clock ? clock.time : formatHour(report.currentTime)}
          </span>
        </div>

        <h1 id="hero-title" className="mt-4 font-display text-[2rem] font-semibold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {place.name}
        </h1>
        {region && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <LuMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{region}</span>
          </p>
        )}

        <div className="mt-5 flex items-end gap-4">
          <p className="tabular font-display text-[5.25rem] font-semibold leading-[0.85] tracking-tighter text-slate-900 dark:text-white" aria-label={`US AQI ${aqi}`}>
            {shown}
          </p>
          <div className="pb-1">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-slate-900 dark:text-white"
              style={{ background: `${level.color}26`, boxShadow: `inset 0 0 0 1px ${level.color}66` }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: level.color }} aria-hidden />
              {level.label}
            </span>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">US AQI</p>
          </div>
        </div>

        <div className="mt-5">
          <AqiScale aqi={report.usAqi} color={level.color} />
        </div>

        <p className="mt-5 text-[0.95rem] font-medium leading-relaxed text-slate-700 dark:text-slate-200">{level.advice}</p>

        <dl className="mt-5 grid grid-cols-3 gap-2">
          {[
            { label: "EU AQI", value: formatNumber(report.euAqi), icon: null },
            { label: "Main", value: main?.symbol ?? "–", icon: <LuWind className="h-3 w-3" aria-hidden /> },
            {
              label: weather ?? "Temp",
              value: report.temperature != null ? `${Math.round(report.temperature)}°C` : "–",
              icon: <LuThermometer className="h-3 w-3" aria-hidden />,
            },
          ].map((s) => (
            <div key={s.label} className="glass-soft min-w-0 px-3 py-2.5">
              <dt className="flex items-center gap-1 truncate text-[0.68rem] font-medium text-slate-500 dark:text-slate-400">
                {s.icon}
                <span className="truncate">{s.label}</span>
              </dt>
              <dd className="tabular mt-0.5 font-display text-lg font-semibold text-slate-900 dark:text-white">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}
