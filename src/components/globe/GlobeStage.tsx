"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { getTheme, getThemeServer, subscribeTheme } from "@/lib/themeStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { GlobeController, GlobeTarget } from "./createGlobe";

export interface StageTarget extends GlobeTarget {
  /** Changes whenever the user picks a different place. */
  key: string;
}

interface GlobeStageProps {
  target: StageTarget | null;
  onArrive?: (key: string) => void;
  /** Rendered next to the pin and kept glued to it as the globe moves. */
  overlay?: ReactNode;
}

/**
 * Fixed, full-screen WebGL globe behind the page. three.js is loaded lazily
 * after first paint, so it never blocks the dashboard from showing.
 */
export function GlobeStage({ target, onArrive, overlay }: GlobeStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<GlobeController | null>(null);
  const targetRef = useRef<StageTarget | null>(target);
  const onArriveRef = useRef(onArrive);
  /** True when WebGL is unavailable: we then report "arrived" straight away. */
  const failedRef = useRef(false);
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getThemeServer);
  const reduced = useReducedMotion();

  useEffect(() => {
    onArriveRef.current = onArrive;
    targetRef.current = target;
  });

  // Create once.
  useEffect(() => {
    let cancelled = false;
    let controller: GlobeController | null = null;
    const canvas = canvasRef.current;
    if (!canvas) return;

    import("./createGlobe")
      .then(({ createGlobe }) => {
        if (cancelled) return;
        controller = createGlobe(canvas, {
          theme: getTheme(),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onArrive: () => {
            const key = targetRef.current?.key;
            if (key) onArriveRef.current?.(key);
          },
        });
        controller.setOverlay(overlayRef.current);
        controller.flyTo(targetRef.current);
        controllerRef.current = controller;
      })
      .catch(() => {
        // No WebGL: the sky background still looks complete without the globe.
        failedRef.current = true;
        const key = targetRef.current?.key;
        if (key && !cancelled) onArriveRef.current?.(key);
      });

    return () => {
      cancelled = true;
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  const targetKey = target?.key ?? null;
  const lat = target?.lat;
  const lon = target?.lon;
  useEffect(() => {
    const t = targetRef.current;
    if (failedRef.current) {
      if (targetKey) onArriveRef.current?.(targetKey);
      return;
    }
    controllerRef.current?.flyTo(t && t.key === targetKey ? t : null);
    // Only fly when the place itself changes; colour updates are handled below.
  }, [targetKey, lat, lon]);

  const color = target?.color;
  useEffect(() => {
    if (color) controllerRef.current?.setColor(color);
  }, [color]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reduced);
  }, [reduced]);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0" style={{ opacity: "var(--globe-dim, 1)" }}>
        <canvas ref={canvasRef} className="h-full w-full opacity-0 transition-opacity duration-[1600ms] ease-out" />
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" style={{ opacity: "var(--pin-dim, 1)" }}>
        <div ref={overlayRef} className="absolute left-0 top-0 transition-opacity duration-300" style={{ opacity: 0 }}>
          {overlay}
        </div>
      </div>
    </>
  );
}
