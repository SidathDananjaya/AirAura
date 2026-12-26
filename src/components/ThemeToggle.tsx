"use client";

import { useSyncExternalStore } from "react";
import { LuMoon, LuSun } from "react-icons/lu";
import { getTheme, getThemeServer, setTheme, subscribeTheme } from "@/lib/themeStore";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getThemeServer);
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} className="icon-btn">
      {theme === "dark" ? <LuSun className="h-[18px] w-[18px]" aria-hidden /> : <LuMoon className="h-[18px] w-[18px]" aria-hidden />}
    </button>
  );
}
