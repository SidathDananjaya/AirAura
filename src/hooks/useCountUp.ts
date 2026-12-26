"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Animates from the previous value to `target` with an ease-out curve. */
export function useCountUp(target: number, duration = 1200): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    let frame = 0;
    const start = performance.now();
    const total = reduced ? 0 : duration;

    const tick = (t: number) => {
      const p = total === 0 ? 1 : Math.min(1, (t - start) / total);
      const eased = 1 - Math.pow(1 - p, 4);
      const next = Math.round(from + (target - from) * eased);
      setValue(next);
      fromRef.current = next;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);

  return value;
}
