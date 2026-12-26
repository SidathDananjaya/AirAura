import { LuHeart } from "react-icons/lu";
import { cn } from "@/utils/cn";

const link =
  "font-medium text-slate-800 underline decoration-lagoon-500/40 underline-offset-4 transition-colors hover:text-lagoon-700 dark:text-slate-200 dark:hover:text-lagoon-300";

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto mt-auto w-full max-w-[90rem] px-3 pb-8 pt-16 sm:px-6 lg:px-8">
      <div className="glass flex flex-col items-center justify-between gap-4 rounded-3xl px-6 py-5 text-sm text-slate-600 dark:text-slate-400 sm:flex-row">
        <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
          Crafted with
          <LuHeart className="h-4 w-4 animate-heartbeat fill-rose-500 text-rose-500" aria-label="love" role="img" />
          by{" "}
          <a className={cn(link, "font-display font-semibold")} href="https://sidath.pages.dev/" target="_blank" rel="noopener">
            Sidath
          </a>
        </p>
        <p className="text-center sm:text-right">
          Air quality data by{" "}
          <a className={link} href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            Open-Meteo
          </a>{" "}
          /{" "}
          <a className={link} href="https://atmosphere.copernicus.eu/" target="_blank" rel="noopener noreferrer">
            CAMS
          </a>
        </p>
      </div>
    </footer>
  );
}
