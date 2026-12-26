"use client";

import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";

const SECTIONS = [
  { id: "now", label: "Now" },
  { id: "hourly", label: "Hourly" },
  { id: "outlook", label: "Outlook" },
] as const;

/** In-page section switcher that highlights the section in view. */
export function NavPills() {
  const [active, setActive] = useState<string>("now");

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className="hidden items-center gap-1 rounded-full border border-slate-900/[0.06] bg-white/70 p-1 dark:border-white/10 dark:bg-white/[0.05] lg:flex">
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-current={active === s.id ? "true" : undefined}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
            active === s.id
              ? "bg-ink-900 text-white shadow-sm dark:bg-white dark:text-ink-950"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
          )}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
