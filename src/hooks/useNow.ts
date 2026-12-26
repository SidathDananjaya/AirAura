"use client";

import { useSyncExternalStore } from "react";

/** Current time, rounded to the minute and refreshed every 15 s. Null during SSR/hydration. */
let snapshot = 0;
const read = () => {
  const minute = Math.floor(Date.now() / 60_000) * 60_000;
  if (minute !== snapshot) snapshot = minute;
  return snapshot;
};

function subscribe(listener: () => void) {
  const id = window.setInterval(listener, 15_000);
  return () => window.clearInterval(id);
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
