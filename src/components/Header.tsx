"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { NavPills } from "./NavPills";
import { SearchBar } from "./SearchBar";
import { LocateButton } from "./LocateButton";
import { ThemeToggle } from "./ThemeToggle";
import type { Place } from "@/types/air";

/** `navKey` changes with the place, so the section observer re-attaches to the freshly mounted sections. */
export function Header({ onSelect, navKey }: { onSelect: (place: Place) => void; navKey: string | null }) {
  return (
    <header className="sticky top-0 z-40 mx-auto w-full max-w-[90rem] px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
      <div className="relative flex items-center gap-2 rounded-full border border-white/80 bg-white/75 py-1.5 pl-3 pr-1.5 shadow-card backdrop-blur-xl dark:border-white/[0.08] dark:bg-ink-900/70 dark:shadow-card-dark sm:gap-3 sm:pl-5">
        <Link href="/" className="shrink-0 rounded-full text-slate-900 dark:text-white" aria-label="AirAura home">
          <Logo />
        </Link>
        <div className="hidden flex-1 justify-center lg:flex">{navKey && <NavPills key={navKey} />}</div>
        {/* Static below md, so the suggestions span the whole header bar instead of the narrow input. */}
        <SearchBar onSelect={onSelect} className="static ml-auto min-w-0 flex-1 sm:max-w-sm md:relative lg:ml-0 lg:w-80 lg:flex-none" />
        <LocateButton onLocate={onSelect} />
        <ThemeToggle />
      </div>
    </header>
  );
}
