import type { IconType } from "react-icons";
import { LuArrowUpRight, LuClock, LuFactory, LuGauge, LuSearch, LuSprout, LuSun } from "react-icons/lu";
import type { Place } from "@/types/air";
import { AQI_LEVELS } from "@/lib/aqi";
import { Card } from "../Card";
import { LocateButton } from "../LocateButton";
import { Stage } from "./Stage";

const QUICK_PICKS: Place[] = [
  { id: "2643743", name: "London", country: "United Kingdom", countryCode: "GB", admin1: "England", latitude: 51.50853, longitude: -0.12574, timezone: "Europe/London" },
  { id: "2950159", name: "Berlin", country: "Germany", countryCode: "DE", admin1: "Land Berlin", latitude: 52.52437, longitude: 13.41053, timezone: "Europe/Berlin" },
  { id: "1248991", name: "Colombo", country: "Sri Lanka", countryCode: "LK", admin1: "Western Province", latitude: 6.93548, longitude: 79.84868, timezone: "Asia/Colombo" },
  { id: "1273294", name: "Delhi", country: "India", countryCode: "IN", admin1: "Delhi", latitude: 28.65195, longitude: 77.23149, timezone: "Asia/Kolkata" },
  { id: "5128581", name: "New York", country: "United States", countryCode: "US", admin1: "New York", latitude: 40.71427, longitude: -74.00597, timezone: "America/New_York" },
  { id: "1850147", name: "Tokyo", country: "Japan", countryCode: "JP", admin1: "Tokyo", latitude: 35.6895, longitude: 139.69171, timezone: "Asia/Tokyo" },
];

const FEATURES: { icon: IconType; title: string; text: string }[] = [
  { icon: LuGauge, title: "Live AQI", text: "US & EU index, updated hourly" },
  { icon: LuFactory, title: "Pollutants", text: "PM2.5, PM10, O₃, NO₂, SO₂, CO" },
  { icon: LuSprout, title: "Pollen", text: "Grass, tree and weed levels" },
  { icon: LuSun, title: "UV index", text: "With your sunscreen window" },
  { icon: LuClock, title: "Best hour", text: "When to head outside today" },
];

export function Welcome({ onSelect }: { onSelect: (place: Place) => void }) {
  return (
    <Stage
      left={
        <Card index={0} labelledBy="welcome-title" className="p-6 sm:p-8">
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-lagoon-500" aria-hidden />
            Air quality, anywhere on Earth
          </p>
          <h1 id="welcome-title" className="mt-5 font-display text-[2.6rem] font-semibold leading-[1.02] tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Know your air.
            <span className="block bg-gradient-to-r from-lagoon-600 to-sky-500 bg-clip-text text-transparent dark:from-lagoon-300 dark:to-sky-300">Breathe easy.</span>
          </h1>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-slate-600 dark:text-slate-400">
            Spin to any city and see in seconds whether it&apos;s a day to run, open the windows or reach for a mask.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <LocateButton variant="pill" onLocate={onSelect} />
            <span className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
              <LuSearch className="h-3.5 w-3.5" aria-hidden /> or search above
            </span>
          </div>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Popular places</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {QUICK_PICKS.map((p, i) => (
              <li key={p.id} className="animate-rise" style={{ animationDelay: `${500 + i * 60}ms` }}>
                <button
                  type="button"
                  onClick={() => onSelect(p)}
                  className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-900/[0.07] bg-white/80 px-4 text-sm font-medium text-slate-800 transition-colors duration-200 hover:border-ink-900 hover:bg-ink-900 hover:text-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white dark:hover:text-ink-950"
                >
                  {p.name}
                  <LuArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      }
      center={
        <p className="glass animate-rise rounded-full px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300" style={{ animationDelay: "900ms" }}>
          Search any city and the globe will fly you there
        </p>
      }
      right={
        <>
          <Card index={1} labelledBy="scale-title">
            <h2 id="scale-title" className="font-display text-[1.05rem] font-semibold tracking-tight text-slate-900 dark:text-white">
              The AQI scale
            </h2>
            <ol className="mt-4 space-y-1.5">
              {AQI_LEVELS.map((l, i) => (
                <li key={l.key} className="glass-soft flex animate-rise items-center gap-3 px-3 py-2" style={{ animationDelay: `${400 + i * 60}ms` }}>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: l.color, boxShadow: `0 0 10px ${l.color}` }} aria-hidden />
                  <span className="flex-1 text-sm font-medium text-slate-900 dark:text-white">{l.label}</span>
                  <span className="tabular text-xs text-slate-500 dark:text-slate-400">
                    {l.min}–{l.key === "hazardous" ? "500" : l.max}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card index={2} labelledBy="features-title">
            <h2 id="features-title" className="font-display text-[1.05rem] font-semibold tracking-tight text-slate-900 dark:text-white">
              What you&apos;ll see
            </h2>
            <ul className="mt-4 space-y-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lagoon-500/10 text-lagoon-700 dark:bg-lagoon-400/10 dark:text-lagoon-300">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">{title}</span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      }
    />
  );
}
