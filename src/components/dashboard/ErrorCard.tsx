import { LuCloudOff, LuRefreshCw } from "react-icons/lu";
import { Card } from "../Card";

export function ErrorCard({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <Card as="div" className="flex flex-col items-center px-8 py-12 text-center">
      <div role="alert" className="flex flex-col items-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300">
          <LuCloudOff className="h-6 w-6" aria-hidden />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Couldn&apos;t reach the air-quality service</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Check your connection and try again. If it keeps happening, the service may be busy for a moment.
        </p>
      </div>
      <button type="button" onClick={onRetry} disabled={retrying} className="btn-ink mt-7">
        <LuRefreshCw className={retrying ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden />
        {retrying ? "Retrying…" : "Try again"}
      </button>
    </Card>
  );
}
