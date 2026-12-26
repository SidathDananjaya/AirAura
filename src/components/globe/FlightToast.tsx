import { LuGlobe } from "react-icons/lu";

export function FlightToast({ name }: { name: string }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
      <p className="flex animate-pop items-center gap-2.5 rounded-full bg-ink-900/90 py-2 pl-2 pr-5 text-sm font-medium text-white shadow-float backdrop-blur-xl dark:bg-white/90 dark:text-ink-950">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-lagoon-500 text-white">
          <LuGlobe className="h-4 w-4 animate-spin [animation-duration:2.5s]" aria-hidden />
        </span>
        Flying to {name}…
      </p>
    </div>
  );
}
