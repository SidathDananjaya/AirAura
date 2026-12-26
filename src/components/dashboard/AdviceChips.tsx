import type { IconType } from "react-icons";
import { LuBan, LuBaby, LuCircleCheck, LuFootprints, LuHeartPulse, LuShield, LuTriangleAlert, LuWind } from "react-icons/lu";
import { getAdvice, STATUS_LABEL, type AdviceStatus, type AdviceTopic } from "@/lib/aqi";
import { cn } from "@/utils/cn";
import { Card, CardTitle } from "../Card";

const TOPIC_ICON: Record<AdviceTopic, IconType> = {
  exercise: LuFootprints,
  windows: LuWind,
  mask: LuShield,
  sensitive: LuBaby,
};

const STATUS_STYLE: Record<AdviceStatus, { icon: IconType; pill: string; tile: string }> = {
  ok: {
    icon: LuCircleCheck,
    pill: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    tile: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  caution: {
    icon: LuTriangleAlert,
    pill: "bg-amber-500/15 text-amber-900 dark:text-amber-300",
    tile: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  },
  avoid: {
    icon: LuBan,
    pill: "bg-rose-500/12 text-rose-800 dark:text-rose-300",
    tile: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};

export function AdviceChips({ aqi, index = 0 }: { aqi: number | null; index?: number }) {
  const items = getAdvice(aqi);

  return (
    <Card index={index} labelledBy="advice-title">
      <CardTitle id="advice-title" icon={<LuHeartPulse className="h-4 w-4" />}>
        Health advice
      </CardTitle>
      <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        {items.map((item, i) => {
          const Icon = TOPIC_ICON[item.topic];
          const status = STATUS_STYLE[item.status];
          const StatusIcon = status.icon;
          return (
            <li key={item.topic} className="glass-soft animate-rise p-3" style={{ animationDelay: `${400 + i * 80}ms` }}>
              <div className="flex items-center justify-between gap-2">
                <span className={cn("grid h-9 w-9 place-items-center rounded-full", status.tile)}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold", status.pill)}>
                  <StatusIcon className="h-3 w-3" aria-hidden />
                  {STATUS_LABEL[item.status]}
                </span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-400">{item.detail}</p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
