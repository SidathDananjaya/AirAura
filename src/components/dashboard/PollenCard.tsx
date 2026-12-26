import type { IconType } from "react-icons";
import { LuEarth, LuFlower2, LuSprout, LuTreeDeciduous, LuWheat } from "react-icons/lu";
import type { PollenGroup, PollenSpecies } from "@/types/air";
import { getPollenLevel } from "@/lib/aqi";
import { cn } from "@/utils/cn";
import { Card, CardTitle } from "../Card";

const GROUPS: { group: PollenGroup; label: string; species: string; icon: IconType; keys: PollenSpecies[] }[] = [
  { group: "grass", label: "Grass", species: "Grasses", icon: LuWheat, keys: ["grass"] },
  { group: "tree", label: "Tree", species: "Birch · Alder · Olive", icon: LuTreeDeciduous, keys: ["birch", "alder", "olive"] },
  { group: "weed", label: "Weed", species: "Ragweed · Mugwort", icon: LuFlower2, keys: ["ragweed", "mugwort"] },
];

const STEP_COLORS = ["#22c55e", "#eab308", "#f97316"];

export function PollenCard({
  pollen,
  available,
  index = 0,
}: {
  pollen: Record<PollenSpecies, number | null>;
  available: boolean;
  index?: number;
}) {
  return (
    <Card index={index} labelledBy="pollen-title" className="flex flex-col">
      <CardTitle id="pollen-title" icon={<LuSprout className="h-4 w-4" />}>
        Pollen
      </CardTitle>

      {!available ? (
        <div className="glass-soft flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-lagoon-500/10 text-lagoon-700 dark:bg-lagoon-400/10 dark:text-lagoon-300">
            <LuEarth className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">Not available here yet</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Pollen data isn&apos;t available for this region yet. Forecasts currently cover Europe only.
          </p>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col justify-between gap-2">
          {GROUPS.map(({ group, label, species, icon: Icon, keys }) => {
            const values = keys.map((k) => pollen[k]).filter((v): v is number => v != null);
            const grains = values.length ? Math.max(...values) : null;
            const level = getPollenLevel(group, grains);
            const step = level?.step ?? 0;
            return (
              <li key={group} className="glass-soft flex items-center gap-3.5 p-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
                  <p className="truncate text-[0.75rem] text-slate-600 dark:text-slate-400">{species}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{level?.label ?? "No data"}</span>
                  <span className="flex gap-1" aria-hidden>
                    {STEP_COLORS.map((c, i) => (
                      <span
                        key={c}
                        className={cn("h-1.5 w-5 rounded-full", i >= step && "bg-slate-900/[0.08] dark:bg-white/[0.1]")}
                        style={i < step ? { background: STEP_COLORS[step - 1] } : undefined}
                      />
                    ))}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
