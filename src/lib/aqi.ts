/**
 * Pure, framework-free air-quality logic: AQI levels, health advice,
 * pollutant sub-indices, pollen and UV thresholds, and "best hour".
 */
import type { HourlyPoint, PollenGroup, PollutantKey } from "@/types/air";

/* ------------------------------------------------------------------ */
/* US EPA AQI levels                                                   */
/* ------------------------------------------------------------------ */

export type AqiLevelKey = "good" | "moderate" | "sensitive" | "unhealthy" | "very" | "hazardous";

export interface AqiLevel {
  key: AqiLevelKey;
  min: number;
  max: number;
  label: string;
  /** Compact label for tight spaces (hourly strip). */
  short: string;
  color: string;
  /** "r g b" triplet for CSS variables / rgba(). */
  rgb: string;
  advice: string;
}

export const AQI_LEVELS: readonly AqiLevel[] = [
  { key: "good", min: 0, max: 50, label: "Good", short: "Good", color: "#22c55e", rgb: "34 197 94", advice: "Great day to be outside. Breathe deep!" },
  { key: "moderate", min: 51, max: 100, label: "Moderate", short: "Moderate", color: "#eab308", rgb: "234 179 8", advice: "Air is fine for most. Sensitive people should take it easy." },
  { key: "sensitive", min: 101, max: 150, label: "Unhealthy for sensitive groups", short: "Sensitive", color: "#f97316", rgb: "249 115 22", advice: "Limit long outdoor activity if you have asthma or allergies." },
  { key: "unhealthy", min: 151, max: 200, label: "Unhealthy", short: "Unhealthy", color: "#ef4444", rgb: "239 68 68", advice: "Reduce time outside. Consider a mask." },
  { key: "very", min: 201, max: 300, label: "Very unhealthy", short: "Very poor", color: "#a855f7", rgb: "168 85 247", advice: "Stay indoors and keep windows closed." },
  { key: "hazardous", min: 301, max: 500, label: "Hazardous", short: "Hazardous", color: "#9f1239", rgb: "159 18 57", advice: "Health alert: avoid all outdoor activity." },
];

export function getAqiLevel(aqi: number | null | undefined): AqiLevel {
  if (aqi == null || !Number.isFinite(aqi)) return AQI_LEVELS[0];
  const v = Math.max(0, Math.round(aqi));
  return AQI_LEVELS.find((l) => v <= l.max) ?? AQI_LEVELS[AQI_LEVELS.length - 1];
}

/* ------------------------------------------------------------------ */
/* Health advice chips                                                 */
/* ------------------------------------------------------------------ */

export type AdviceStatus = "ok" | "caution" | "avoid";
export type AdviceTopic = "exercise" | "windows" | "mask" | "sensitive";

export interface AdviceItem {
  topic: AdviceTopic;
  title: string;
  status: AdviceStatus;
  detail: string;
}

export const STATUS_LABEL: Record<AdviceStatus, string> = {
  ok: "Go ahead",
  caution: "Take care",
  avoid: "Avoid",
};

export function getAdvice(aqi: number | null): AdviceItem[] {
  const v = aqi ?? 0;
  const pick = (ok: number, caution: number): AdviceStatus => (v <= ok ? "ok" : v <= caution ? "caution" : "avoid");

  const exercise = pick(100, 150);
  const windows = pick(100, 150);
  const mask: AdviceStatus = v <= 100 ? "ok" : v <= 150 ? "caution" : "avoid";
  const sensitive = pick(50, 100);

  return [
    {
      topic: "exercise",
      title: "Outdoor exercise",
      status: exercise,
      detail:
        exercise === "ok" ? "Ideal for a run or ride." : exercise === "caution" ? "Keep workouts short and easy." : "Move your workout indoors.",
    },
    {
      topic: "windows",
      title: "Open windows",
      status: windows,
      detail:
        windows === "ok" ? "Let the fresh air in." : windows === "caution" ? "Ventilate briefly, then close." : "Keep windows closed today.",
    },
    {
      topic: "mask",
      title: "Mask",
      status: mask,
      // For the mask chip, "ok" means no mask needed.
      detail: mask === "ok" ? "No mask needed." : mask === "caution" ? "Sensitive people: wear an N95." : "Wear an N95 outdoors.",
    },
    {
      topic: "sensitive",
      title: "Kids & elderly",
      status: sensitive,
      detail:
        sensitive === "ok" ? "Safe to play outside." : sensitive === "caution" ? "Short outdoor play only." : "Keep them indoors.",
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Pollutants: EPA sub-index from Open-Meteo concentrations (µg/m³)    */
/* ------------------------------------------------------------------ */

type Breakpoint = [cLow: number, cHigh: number, iLow: number, iHigh: number];

const AQI_BANDS: [number, number][] = [
  [0, 50],
  [51, 100],
  [101, 150],
  [151, 200],
  [201, 300],
  [301, 500],
];
const band = (concs: [number, number][]): Breakpoint[] => concs.map(([lo, hi], i) => [lo, hi, ...AQI_BANDS[i]]);

/** Breakpoints in the EPA's native unit (µg/m³ for PM, ppb for gases, ppm for CO). */
const BREAKPOINTS: Record<PollutantKey, Breakpoint[]> = {
  pm2_5: band([[0, 9], [9.1, 35.4], [35.5, 55.4], [55.5, 125.4], [125.5, 225.4], [225.5, 325.4]]),
  pm10: band([[0, 54], [55, 154], [155, 254], [255, 354], [355, 424], [425, 604]]),
  ozone: band([[0, 54], [55, 70], [71, 85], [86, 105], [106, 200], [201, 404]]),
  nitrogen_dioxide: band([[0, 53], [54, 100], [101, 360], [361, 649], [650, 1249], [1250, 2049]]),
  sulphur_dioxide: band([[0, 35], [36, 75], [76, 185], [186, 304], [305, 604], [605, 1004]]),
  carbon_monoxide: band([[0, 4.4], [4.5, 9.4], [9.5, 12.4], [12.5, 15.4], [15.5, 30.4], [30.5, 50.4]]),
};

/** µg/m³ → EPA unit at 25 °C. */
const TO_EPA_UNIT: Record<PollutantKey, (ugm3: number) => number> = {
  pm2_5: (v) => v,
  pm10: (v) => v,
  ozone: (v) => v / 1.96,
  nitrogen_dioxide: (v) => v / 1.88,
  sulphur_dioxide: (v) => v / 2.62,
  carbon_monoxide: (v) => v / 1145,
};

export function pollutantSubIndex(key: PollutantKey, ugm3: number | null): number | null {
  if (ugm3 == null || !Number.isFinite(ugm3)) return null;
  const c = Math.max(0, TO_EPA_UNIT[key](ugm3));
  const bps = BREAKPOINTS[key];
  for (const [cLo, cHi, iLo, iHi] of bps) {
    if (c <= cHi) return Math.round(((iHi - iLo) / (cHi - cLo)) * (Math.max(c, cLo) - cLo) + iLo);
  }
  return 500;
}

export interface PollutantMeta {
  key: PollutantKey;
  label: string;
  /** Subscript-friendly symbol. */
  symbol: string;
  unit: string;
  name: string;
  about: string;
}

export const POLLUTANTS: readonly PollutantMeta[] = [
  { key: "pm2_5", label: "PM2.5", symbol: "PM₂.₅", unit: "µg/m³", name: "Fine particles", about: "Tiny particles from traffic, fires and industry that reach deep into the lungs." },
  { key: "pm10", label: "PM10", symbol: "PM₁₀", unit: "µg/m³", name: "Coarse particles", about: "Dust, pollen and construction particles that irritate the nose and throat." },
  { key: "ozone", label: "O3", symbol: "O₃", unit: "µg/m³", name: "Ozone", about: "Forms when sunlight reacts with exhaust fumes. Peaks on hot afternoons." },
  { key: "nitrogen_dioxide", label: "NO2", symbol: "NO₂", unit: "µg/m³", name: "Nitrogen dioxide", about: "Mostly from car engines and power plants. Inflames the airways." },
  { key: "sulphur_dioxide", label: "SO2", symbol: "SO₂", unit: "µg/m³", name: "Sulphur dioxide", about: "From burning coal and oil, ships and volcanoes. Triggers asthma." },
  { key: "carbon_monoxide", label: "CO", symbol: "CO", unit: "µg/m³", name: "Carbon monoxide", about: "Odourless gas from incomplete burning, such as traffic and stoves." },
];

/** The pollutant with the highest sub-index: what is driving the AQI right now. */
export function dominantPollutant(values: Record<PollutantKey, number | null>): PollutantMeta | null {
  let best: PollutantMeta | null = null;
  let bestIdx = -1;
  for (const meta of POLLUTANTS) {
    const idx = pollutantSubIndex(meta.key, values[meta.key]);
    if (idx != null && idx > bestIdx) {
      best = meta;
      bestIdx = idx;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Pollen (grains/m³)                                                  */
/* ------------------------------------------------------------------ */

export type PollenLevelKey = "none" | "low" | "moderate" | "high";

export interface PollenLevel {
  key: PollenLevelKey;
  label: string;
  /** 0-3, used for the segmented meter. */
  step: number;
}

const POLLEN_LEVELS: Record<PollenLevelKey, PollenLevel> = {
  none: { key: "none", label: "None", step: 0 },
  low: { key: "low", label: "Low", step: 1 },
  moderate: { key: "moderate", label: "Moderate", step: 2 },
  high: { key: "high", label: "High", step: 3 },
};

/** Upper bounds for Low and Moderate; anything above is High. */
const POLLEN_THRESHOLDS: Record<PollenGroup, [low: number, moderate: number]> = {
  grass: [20, 50],
  tree: [15, 90],
  weed: [10, 50],
};

export function getPollenLevel(group: PollenGroup, grains: number | null): PollenLevel | null {
  if (grains == null) return null;
  if (grains < 1) return POLLEN_LEVELS.none;
  const [low, moderate] = POLLEN_THRESHOLDS[group];
  if (grains <= low) return POLLEN_LEVELS.low;
  if (grains <= moderate) return POLLEN_LEVELS.moderate;
  return POLLEN_LEVELS.high;
}

/** The strongest pollen group for a day, e.g. { group: "grass", level: High }. */
export function dominantPollen(
  values: Record<PollenGroup, number | null>,
): { group: PollenGroup; level: PollenLevel } | null {
  let best: { group: PollenGroup; level: PollenLevel } | null = null;
  for (const group of ["grass", "tree", "weed"] as const) {
    const level = getPollenLevel(group, values[group]);
    if (level && (!best || level.step > best.level.step)) best = { group, level };
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* UV index                                                            */
/* ------------------------------------------------------------------ */

export interface UvLevel {
  label: string;
  color: string;
  advice: string;
}

export function getUvLevel(uv: number | null): UvLevel {
  const v = uv ?? 0;
  if (v < 3) return { label: "Low", color: "#22c55e", advice: "No protection needed. Enjoy the daylight." };
  if (v < 6) return { label: "Moderate", color: "#eab308", advice: "Wear sunglasses and SPF 30 around midday." };
  if (v < 8) return { label: "High", color: "#f97316", advice: "SPF 30+, a hat and shade from late morning." };
  if (v < 11) return { label: "Very high", color: "#ef4444", advice: "Avoid the midday sun. Cover up and reapply SPF." };
  return { label: "Extreme", color: "#a855f7", advice: "Stay in the shade. Unprotected skin burns in minutes." };
}

/** First and last hour of a day when UV ≥ 3, e.g. ["…T10:00", "…T15:00"]. */
export function sunscreenWindow(hourly: HourlyPoint[], date: string): [string, string] | null {
  const hours = hourly.filter((p) => p.time.startsWith(date) && (p.uv ?? 0) >= 3);
  if (!hours.length) return null;
  return [hours[0].time, hours[hours.length - 1].time];
}

/* ------------------------------------------------------------------ */
/* Timeline helpers                                                    */
/* ------------------------------------------------------------------ */

/** The next 24 hourly points starting at the hour of `currentTime` (both local wall time). */
export function nextHours(hourly: HourlyPoint[], currentTime: string, count = 24): HourlyPoint[] {
  const hourKey = `${currentTime.slice(0, 13)}:00`;
  const start = hourly.findIndex((p) => p.time >= hourKey);
  return start === -1 ? [] : hourly.slice(start, start + count);
}

/**
 * The best hour to go outside: lowest AQI during waking hours (6 AM–9 PM).
 * Ties go to the earliest hour. Falls back to any hour if none are in that window.
 */
export function bestHour(points: HourlyPoint[]): HourlyPoint | null {
  const valid = points.filter((p) => p.aqi != null);
  const daytime = valid.filter((p) => {
    const h = Number(p.time.slice(11, 13));
    return h >= 6 && h <= 21;
  });
  const pool = daytime.length ? daytime : valid;
  let best: HourlyPoint | null = null;
  for (const p of pool) if (!best || (p.aqi as number) < (best.aqi as number)) best = p;
  return best;
}

/* ------------------------------------------------------------------ */
/* Weather codes (WMO)                                                 */
/* ------------------------------------------------------------------ */

export function weatherLabel(code: number | null): string | null {
  if (code == null) return null;
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

/**
 * Position (0–1) of an AQI value on a scale split into six equal segments,
 * one per EPA level, interpolated linearly inside its level.
 */
export function aqiScalePosition(aqi: number | null): number {
  const seg = 1 / AQI_LEVELS.length;
  const v = Math.max(0, Math.min(aqi ?? 0, 500));
  const found = AQI_LEVELS.findIndex((l) => v <= l.max);
  const idx = found === -1 ? AQI_LEVELS.length - 1 : found;
  const level = AQI_LEVELS[idx];
  const lo = idx === 0 ? 0 : level.min - 1;
  return idx * seg + ((v - lo) / (level.max - lo)) * seg;
}
