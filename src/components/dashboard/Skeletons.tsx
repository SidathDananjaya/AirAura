import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Stage } from "./Stage";

function Shell({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass p-5 sm:p-6", className)}>{children}</div>;
}

const Line = ({ className }: { className?: string }) => <div className={cn("skeleton h-3", className)} />;

/** Mirrors the real layout so nothing jumps when data arrives. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-4 lg:space-y-6" aria-hidden>
      <Stage
        left={
          <>
            <Shell>
              <Line className="w-28" />
              <div className="skeleton mt-5 h-9 w-44" />
              <Line className="mt-3 w-36" />
              <div className="mt-6 flex items-end gap-4">
                <div className="skeleton h-20 w-28" />
                <div className="skeleton h-7 w-24 rounded-full" />
              </div>
              <div className="skeleton mt-6 h-2 w-full rounded-full" />
              <Line className="mt-6 w-full" />
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-14 rounded-2xl" />
                ))}
              </div>
            </Shell>
            <Shell>
              <Line className="mb-5 w-32" />
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-28 rounded-2xl" />
                ))}
              </div>
            </Shell>
          </>
        }
        right={
          <>
            <Shell>
              <Line className="mb-5 w-28" />
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="skeleton h-24 rounded-2xl" />
                ))}
              </div>
            </Shell>
            <Shell>
              <Line className="mb-5 w-24" />
              <div className="skeleton h-12 w-full" />
              <div className="skeleton mt-5 h-1.5 w-full rounded-full" />
              <div className="skeleton mt-5 h-11 rounded-2xl" />
            </Shell>
          </>
        }
      />
      <Shell>
        <Line className="mb-6 w-32" />
        <div className="skeleton h-44 w-full rounded-2xl sm:h-52" />
      </Shell>
    </div>
  );
}
