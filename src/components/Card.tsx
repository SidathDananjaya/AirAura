import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Stagger index for the entrance animation. */
  index?: number;
  as?: "section" | "div" | "article";
  labelledBy?: string;
  id?: string;
  style?: CSSProperties;
}

export function Card({ children, className, index = 0, as: Tag = "section", labelledBy, id, style }: CardProps) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={cn("glass animate-rise p-5 sm:p-6", className)}
      style={{ animationDelay: `${120 + index * 90}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}

export function CardTitle({ id, icon, children, aside }: { id?: string; icon?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2.5 font-display text-[1.05rem] font-semibold tracking-tight text-slate-900 dark:text-white">
        {icon && (
          <span className="grid h-8 w-8 place-items-center rounded-full bg-lagoon-500/10 text-lagoon-700 dark:bg-lagoon-400/10 dark:text-lagoon-300" aria-hidden>
            {icon}
          </span>
        )}
        {children}
      </h2>
      {aside}
    </div>
  );
}
