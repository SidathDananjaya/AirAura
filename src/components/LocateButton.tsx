"use client";

import { useState } from "react";
import { LuLoaderCircle, LuLocateFixed } from "react-icons/lu";
import { placeFromCoords } from "@/lib/airApi";
import type { Place } from "@/types/air";
import { cn } from "@/utils/cn";

type Status = "idle" | "locating" | "error";

const MESSAGES: Record<number, string> = {
  1: "Location access was denied. You can search for a city instead.",
  2: "Your location isn't available right now.",
  3: "Finding your location took too long. Try again.",
};

export function LocateButton({
  onLocate,
  variant = "icon",
  className,
}: {
  onLocate: (place: Place) => void;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setMessage("Your browser doesn't support location.");
      return;
    }
    setStatus("locating");
    setMessage("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const place = await placeFromCoords(coords.latitude, coords.longitude);
        setStatus("idle");
        onLocate(place);
      },
      (err) => {
        setStatus("error");
        setMessage(MESSAGES[err.code] ?? "Couldn't get your location.");
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60 * 1000 },
    );
  };

  const busy = status === "locating";
  const Icon = busy ? LuLoaderCircle : LuLocateFixed;

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={locate}
        disabled={busy}
        aria-label="Use my location"
        title="Use my location"
        aria-busy={busy}
        className={cn(
          "flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border transition-colors duration-200 disabled:cursor-wait",
          variant === "icon"
            ? "w-11 border-slate-900/[0.06] bg-white/80 text-slate-700 shadow-sm hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12] dark:hover:text-white"
            : "border-transparent bg-ink-900 px-6 text-sm font-semibold text-white shadow-float hover:bg-ink-800 dark:bg-white dark:text-ink-950 dark:hover:bg-mist-100",
        )}
      >
        <Icon className={cn("h-[18px] w-[18px]", busy && "animate-spin")} aria-hidden />
        {variant === "pill" && <span>{busy ? "Locating…" : "Use my location"}</span>}
      </button>
      <p
        role="status"
        aria-live="polite"
        className={cn(
          "absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 text-left text-sm text-slate-700 shadow-xl backdrop-blur-xl transition-opacity dark:border-white/10 dark:bg-ink-850/95 dark:text-slate-300",
          variant === "pill" && "left-1/2 right-auto -translate-x-1/2",
          status === "error" ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        {message}
      </p>
    </div>
  );
}
