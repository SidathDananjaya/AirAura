import type { Place } from "@/types/air";

/**
 * The last viewed place, persisted in localStorage and read through
 * useSyncExternalStore so the server render and first client render agree.
 */
const KEY = "airaura:place";
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedPlace: Place | null = null;

function parse(raw: string | null): Place | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Place;
    return typeof p?.latitude === "number" && typeof p?.longitude === "number" && p.name ? p : null;
  } catch {
    return null;
  }
}

export function getSavedPlace(): Place | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPlace = parse(raw);
  }
  return cachedPlace;
}

/** On the server we don't know yet: `undefined` means "still loading". */
export const getSavedPlaceServer = (): Place | null | undefined => undefined;

export function savePlace(place: Place) {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    /* storage blocked: the in-memory atom still works */
  }
  listeners.forEach((l) => l());
}

export function subscribeSavedPlace(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
