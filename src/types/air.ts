/** A place the user can look up air quality for. */
export interface Place {
  id: string;
  name: string;
  /** Region / state, e.g. "Western Province". */
  admin1?: string;
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

/* ------------------------------------------------------------------ */
/* Raw Open-Meteo responses (only the fields we request)               */
/* ------------------------------------------------------------------ */

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

type Nullable<T> = { [K in keyof T]: T[K] | null };

export interface RawAirCurrent {
  time: string;
  us_aqi: number;
  european_aqi: number;
  pm2_5: number;
  pm10: number;
  ozone: number;
  nitrogen_dioxide: number;
  sulphur_dioxide: number;
  carbon_monoxide: number;
  alder_pollen: number;
  birch_pollen: number;
  grass_pollen: number;
  mugwort_pollen: number;
  olive_pollen: number;
  ragweed_pollen: number;
}

export interface RawAirHourly {
  time: string[];
  us_aqi: (number | null)[];
  pm2_5: (number | null)[];
  pm10: (number | null)[];
  ozone: (number | null)[];
  grass_pollen: (number | null)[];
  birch_pollen: (number | null)[];
  alder_pollen: (number | null)[];
  olive_pollen: (number | null)[];
  ragweed_pollen: (number | null)[];
  mugwort_pollen: (number | null)[];
}

export interface AirQualityResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: Nullable<RawAirCurrent> & { time: string };
  hourly: RawAirHourly;
}

export interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    uv_index: number | null;
    temperature_2m: number | null;
    weather_code: number | null;
    is_day: number | null;
  };
  hourly: {
    time: string[];
    uv_index: (number | null)[];
  };
  daily: {
    time: string[];
    uv_index_max: (number | null)[];
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
  };
}

/* ------------------------------------------------------------------ */
/* Normalised report the UI renders                                    */
/* ------------------------------------------------------------------ */

export type PollutantKey = "pm2_5" | "pm10" | "ozone" | "nitrogen_dioxide" | "sulphur_dioxide" | "carbon_monoxide";

export type PollenSpecies = "alder" | "birch" | "olive" | "grass" | "mugwort" | "ragweed";

export type PollenGroup = "grass" | "tree" | "weed";

export interface HourlyPoint {
  /** Local wall-clock time at the place, ISO without offset: "2026-12-21T07:00". */
  time: string;
  aqi: number | null;
  grass: number | null;
  tree: number | null;
  weed: number | null;
  uv: number | null;
}

export interface DailyPoint {
  /** Local date "2026-12-21". */
  date: string;
  maxAqi: number | null;
  minAqi: number | null;
  uvMax: number | null;
  tempMax: number | null;
  tempMin: number | null;
  weatherCode: number | null;
  /** Highest pollen count per group that day, null when pollen isn't covered. */
  pollen: Record<PollenGroup, number | null>;
}

export interface AirReport {
  timezone: string;
  /** Local time of the latest measurement at the place. */
  currentTime: string;
  usAqi: number | null;
  euAqi: number | null;
  pollutants: Record<PollutantKey, number | null>;
  pollen: Record<PollenSpecies, number | null>;
  /** False outside Europe, where Open-Meteo returns null for every pollen field. */
  pollenAvailable: boolean;
  uv: number | null;
  temperature: number | null;
  weatherCode: number | null;
  isDay: boolean;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}
