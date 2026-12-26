import type {
  AirQualityResponse,
  AirReport,
  DailyPoint,
  ForecastResponse,
  GeocodingResponse,
  HourlyPoint,
  Place,
  PollenGroup,
} from "@/types/air";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
/** Free, key-less reverse geocoder used to name the "use my location" result. */
const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

const AIR_CURRENT = [
  "us_aqi",
  "european_aqi",
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
  "alder_pollen",
  "birch_pollen",
  "grass_pollen",
  "mugwort_pollen",
  "olive_pollen",
  "ragweed_pollen",
].join(",");

const AIR_HOURLY = [
  "us_aqi",
  "pm2_5",
  "pm10",
  "ozone",
  "grass_pollen",
  "birch_pollen",
  "alder_pollen",
  "olive_pollen",
  "ragweed_pollen",
  "mugwort_pollen",
].join(",");

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);
  return (await res.json()) as T;
}

/* ------------------------------------------------------------------ */
/* Places                                                              */
/* ------------------------------------------------------------------ */

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const name = query.trim();
  if (name.length < 2) return [];
  const params = new URLSearchParams({ name, count: "6", language: "en", format: "json" });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal);
  return (data.results ?? []).map((r) => ({
    id: String(r.id),
    name: r.name,
    admin1: r.admin1,
    country: r.country,
    countryCode: r.country_code,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));
}

interface ReverseResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

/** Turns coordinates into a named place. Never throws: falls back to "Your location". */
export async function placeFromCoords(latitude: number, longitude: number): Promise<Place> {
  const base: Place = {
    id: `geo:${latitude.toFixed(3)},${longitude.toFixed(3)}`,
    name: "Your location",
    latitude,
    longitude,
  };
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: "en",
    });
    const r = await getJson<ReverseResponse>(`${REVERSE_URL}?${params}`);
    return {
      ...base,
      name: r.city || r.locality || base.name,
      admin1: r.principalSubdivision || undefined,
      country: r.countryName || undefined,
      countryCode: r.countryCode || undefined,
    };
  } catch {
    return base;
  }
}

/* ------------------------------------------------------------------ */
/* Air quality report                                                  */
/* ------------------------------------------------------------------ */

const maxOf = (...values: (number | null | undefined)[]): number | null => {
  const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return nums.length ? Math.max(...nums) : null;
};

const minOf = (...values: (number | null | undefined)[]): number | null => {
  const nums = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return nums.length ? Math.min(...nums) : null;
};

export async function fetchAirReport(place: Place, signal?: AbortSignal): Promise<AirReport> {
  const coords = { latitude: String(place.latitude), longitude: String(place.longitude), timezone: "auto" };

  const airParams = new URLSearchParams({
    ...coords,
    forecast_days: "5",
    current: AIR_CURRENT,
    hourly: AIR_HOURLY,
  });
  const forecastParams = new URLSearchParams({
    ...coords,
    forecast_days: "5",
    current: "uv_index,temperature_2m,weather_code,is_day",
    hourly: "uv_index",
    daily: "uv_index_max,weather_code,temperature_2m_max,temperature_2m_min",
  });

  // Weather context is a bonus: if it fails we still show the air quality.
  const [air, forecast] = await Promise.all([
    getJson<AirQualityResponse>(`${AIR_URL}?${airParams}`, signal),
    getJson<ForecastResponse>(`${FORECAST_URL}?${forecastParams}`, signal).catch((err) => {
      if (signal?.aborted) throw err;
      return null;
    }),
  ]);

  return normaliseReport(air, forecast);
}

export function normaliseReport(air: AirQualityResponse, forecast: ForecastResponse | null): AirReport {
  const c = air.current;
  const h = air.hourly;

  const uvByTime = new Map<string, number | null>();
  forecast?.hourly.time.forEach((t, i) => uvByTime.set(t, forecast.hourly.uv_index[i] ?? null));

  const hourly: HourlyPoint[] = h.time.map((time, i) => ({
    time,
    aqi: h.us_aqi[i] ?? null,
    grass: h.grass_pollen?.[i] ?? null,
    tree: maxOf(h.birch_pollen?.[i], h.alder_pollen?.[i], h.olive_pollen?.[i]),
    weed: maxOf(h.ragweed_pollen?.[i], h.mugwort_pollen?.[i]),
    uv: uvByTime.get(time) ?? null,
  }));

  const pollen = {
    alder: c.alder_pollen,
    birch: c.birch_pollen,
    olive: c.olive_pollen,
    grass: c.grass_pollen,
    mugwort: c.mugwort_pollen,
    ragweed: c.ragweed_pollen,
  };

  const pollenAvailable =
    Object.values(pollen).some((v) => v !== null) || hourly.some((p) => p.grass !== null || p.tree !== null);

  // Group hourly values by local date for the 5-day outlook.
  const days = new Map<string, HourlyPoint[]>();
  for (const p of hourly) {
    const date = p.time.slice(0, 10);
    const list = days.get(date);
    if (list) list.push(p);
    else days.set(date, [p]);
  }

  const daily: DailyPoint[] = [...days.entries()].slice(0, 5).map(([date, points]) => {
    const fi = forecast?.daily.time.indexOf(date) ?? -1;
    const pollenFor = (g: PollenGroup) => (pollenAvailable ? maxOf(...points.map((p) => p[g])) : null);
    return {
      date,
      maxAqi: maxOf(...points.map((p) => p.aqi)),
      minAqi: minOf(...points.map((p) => p.aqi)),
      uvMax: fi >= 0 ? (forecast!.daily.uv_index_max[fi] ?? null) : null,
      tempMax: fi >= 0 ? (forecast!.daily.temperature_2m_max[fi] ?? null) : null,
      tempMin: fi >= 0 ? (forecast!.daily.temperature_2m_min[fi] ?? null) : null,
      weatherCode: fi >= 0 ? (forecast!.daily.weather_code[fi] ?? null) : null,
      pollen: { grass: pollenFor("grass"), tree: pollenFor("tree"), weed: pollenFor("weed") },
    };
  });

  return {
    timezone: air.timezone,
    currentTime: c.time,
    usAqi: c.us_aqi,
    euAqi: c.european_aqi,
    pollutants: {
      pm2_5: c.pm2_5,
      pm10: c.pm10,
      ozone: c.ozone,
      nitrogen_dioxide: c.nitrogen_dioxide,
      sulphur_dioxide: c.sulphur_dioxide,
      carbon_monoxide: c.carbon_monoxide,
    },
    pollen,
    pollenAvailable,
    uv: forecast?.current.uv_index ?? null,
    temperature: forecast?.current.temperature_2m ?? null,
    weatherCode: forecast?.current.weather_code ?? null,
    isDay: (forecast?.current.is_day ?? 1) === 1,
    hourly,
    daily,
  };
}
