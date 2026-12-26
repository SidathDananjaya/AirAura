"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { LuLoaderCircle, LuMapPin, LuSearch, LuX } from "react-icons/lu";
import { searchPlaces } from "@/lib/airApi";
import type { Place } from "@/types/air";
import { cn } from "@/utils/cn";

function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

const describe = (p: Place) => [p.admin1, p.country].filter(Boolean).join(", ");

export function SearchBar({ onSelect, className }: { onSelect: (place: Place) => void; className?: string }) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = useDebounced(query.trim());

  const { data: results = [], isFetching, isError } = useQuery({
    queryKey: ["geocode", term.toLowerCase()],
    queryFn: ({ signal }) => searchPlaces(term, signal),
    enabled: term.length >= 2,
    staleTime: 24 * 60 * 60 * 1000,
  });

  const showList = open && term.length >= 2 && (results.length > 0 || !isFetching);
  const hasResults = results.length > 0;

  const choose = (place: Place) => {
    onSelect(place);
    setQuery("");
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      if (hasResults) setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hasResults) setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      const target = results[active] ?? results[0];
      if (showList && target) {
        e.preventDefault();
        choose(target);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      } else {
        setQuery("");
      }
    }
  };

  return (
    <div className={cn("relative", className)}>
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search for a city
      </label>
      <div className="group relative">
        <LuSearch
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-lagoon-600 dark:text-slate-400 dark:group-focus-within:text-lagoon-300"
        />
        <input
          ref={inputRef}
          id={`${listId}-input`}
          type="text"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search a city…"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-opt-${active}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-full border border-slate-900/[0.07] bg-mist-100/80 pl-11 pr-11 text-base text-slate-900 placeholder:text-slate-500 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-lagoon-500/60 focus:bg-white focus:shadow-[0_0_0_4px_rgb(16_158_163/0.14)] focus-visible:ring-0 focus-visible:ring-offset-0 dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-lagoon-400/50 dark:focus:bg-white/[0.09] sm:text-sm"
        />
        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center">
          {isFetching ? (
            <span className="grid h-8 w-8 place-items-center" aria-hidden>
              <LuLoaderCircle className="h-4 w-4 animate-spin text-slate-500 dark:text-slate-400" />
            </span>
          ) : query ? (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-slate-500 transition-colors hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <LuX className="h-4 w-4" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 origin-top overflow-hidden rounded-3xl border border-white/80 bg-white/95 p-1.5 shadow-float backdrop-blur-2xl transition-[opacity,transform] duration-200 dark:border-white/10 dark:bg-ink-850/95 dark:shadow-black/50",
          showList ? "opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <ul id={`${listId}-list`} role="listbox" aria-label="City suggestions">
          {results.map((place, i) => (
            <li
              key={place.id}
              id={`${listId}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(place)}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-150",
                i === active ? "bg-lagoon-500/10 dark:bg-white/[0.08]" : "",
              )}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lagoon-500/10 text-lagoon-700 dark:bg-lagoon-400/10 dark:text-lagoon-300">
                <LuMapPin className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{place.name}</span>
                {describe(place) && <span className="block truncate text-xs text-slate-600 dark:text-slate-400">{describe(place)}</span>}
              </span>
              {place.countryCode && (
                <span className="ml-auto shrink-0 rounded-full border border-slate-900/[0.08] px-2 py-0.5 text-[0.65rem] font-semibold tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-400">
                  {place.countryCode}
                </span>
              )}
            </li>
          ))}
        </ul>
        {!hasResults && !isFetching && term === query.trim() && (
          <p className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400" role="status">
            {isError ? "Search is unavailable right now. Try again in a moment." : `No places found for “${term}”.`}
          </p>
        )}
      </div>
    </div>
  );
}
