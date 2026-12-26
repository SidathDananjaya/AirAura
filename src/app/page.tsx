"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useAtom } from "jotai";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LuLoaderCircle, LuMapPin } from "react-icons/lu";
import { placeAtom } from "./atom";
import { fetchAirReport } from "@/lib/airApi";
import { getAqiLevel } from "@/lib/aqi";
import { getSavedPlace, getSavedPlaceServer, savePlace, subscribeSavedPlace } from "@/lib/placeStore";
import type { Place } from "@/types/air";
import { cn } from "@/utils/cn";
import { Header } from "@/components/Header";
import { GlobeStage, type StageTarget } from "@/components/globe/GlobeStage";
import { SkyBackground } from "@/components/globe/SkyBackground";
import { PinOverlay } from "@/components/globe/PinOverlay";
import { FlightToast } from "@/components/globe/FlightToast";
import { Stage } from "@/components/dashboard/Stage";
import { AqiHero } from "@/components/dashboard/AqiHero";
import { AdviceChips } from "@/components/dashboard/AdviceChips";
import { PollutantsGrid } from "@/components/dashboard/PollutantsGrid";
import { PollenCard } from "@/components/dashboard/PollenCard";
import { UvCard } from "@/components/dashboard/UvCard";
import { HourlyAqi } from "@/components/dashboard/HourlyAqi";
import { DailyOutlook } from "@/components/dashboard/DailyOutlook";
import { DashboardSkeleton } from "@/components/dashboard/Skeletons";
import { ErrorCard } from "@/components/dashboard/ErrorCard";
import { Welcome } from "@/components/dashboard/Welcome";

/** Brand teal, used for the pin and halo before a place's AQI is known. */
const IDLE_COLOR = "#109ea3";

const coords = (p: Place) =>
  `${Math.abs(p.latitude).toFixed(2)}° ${p.latitude >= 0 ? "N" : "S"} · ${Math.abs(p.longitude).toFixed(2)}° ${p.longitude >= 0 ? "E" : "W"}`;

export default function Home() {
  // `undefined` until the browser has read localStorage (also on the server).
  const saved = useSyncExternalStore(subscribeSavedPlace, getSavedPlace, getSavedPlaceServer);
  const [picked, setPicked] = useAtom(placeAtom);
  const place = picked ?? saved;
  const [arrivedKey, setArrivedKey] = useState<string | null>(null);

  const select = (p: Place) => {
    setPicked(p);
    savePlace(p);
    // Bring the globe back into view so the flight is visible.
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };

  const query = useQuery({
    queryKey: ["air", place?.latitude.toFixed(3), place?.longitude.toFixed(3)],
    queryFn: async ({ signal }) => ({ place: place as Place, report: await fetchAirReport(place as Place, signal) }),
    enabled: !!place,
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  const updating = query.isPlaceholderData;
  const current = data && place && data.place.id === place.id ? data : null;
  const color = current ? getAqiLevel(current.report.usAqi).color : IDLE_COLOR;

  const target: StageTarget | null = place ? { key: place.id, lat: place.latitude, lon: place.longitude, color } : null;
  const arrived = !!place && arrivedKey === place.id;

  let content: ReactNode;
  if (place === undefined || (place && query.isPending)) {
    content = <DashboardSkeleton />;
  } else if (place === null) {
    content = <Welcome onSelect={select} />;
  } else if (query.isError && !data) {
    content = <Stage left={<ErrorCard onRetry={() => query.refetch()} retrying={query.isFetching} />} right={null} />;
  } else if (data) {
    const { report } = data;
    content = (
      // Re-mount on each new place so every card replays its entrance animation.
      <div
        key={data.place.id}
        aria-busy={updating}
        className={cn("space-y-4 transition-[opacity,filter] duration-500 lg:space-y-6", updating && "pointer-events-none opacity-60 blur-[1px]")}
      >
        <Stage
          id="now"
          left={
            <>
              <AqiHero place={data.place} report={report} index={0} />
              <AdviceChips aqi={report.usAqi} index={2} />
            </>
          }
          center={
            <p className="glass flex animate-rise items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300" style={{ animationDelay: "1s" }}>
              <LuMapPin className="h-3.5 w-3.5 text-lagoon-600 dark:text-lagoon-300" aria-hidden />
              <span className="tabular">{coords(data.place)}</span>
              <span className="text-slate-400" aria-hidden>
                ·
              </span>
              <span>{report.timezone.replace(/_/g, " ")}</span>
            </p>
          }
          right={
            <>
              <PollutantsGrid values={report.pollutants} index={1} />
              <UvCard report={report} index={3} />
            </>
          }
        />
        <section id="hourly" className="scroll-mt-28">
          <HourlyAqi report={report} index={4} />
        </section>
        <section id="outlook" className="grid scroll-mt-28 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <PollenCard pollen={report.pollen} available={report.pollenAvailable} index={5} />
          <DailyOutlook report={report} index={6} className="lg:col-span-2" />
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-x-clip" style={{ "--aura-color": color } as CSSProperties}>
      <SkyBackground />
      <GlobeStage
        target={target}
        onArrive={setArrivedKey}
        overlay={place ? <PinOverlay name={place.name} report={current?.report ?? null} arrived={arrived} /> : null}
      />
      {place && !arrived && <FlightToast name={place.name} />}

      <Header onSelect={select} navKey={data ? data.place.id : null} />

      <main id="main" className="relative z-10 mx-auto w-full max-w-[90rem] flex-1 px-3 pt-6 sm:px-6 lg:px-8">
        {updating && (
          <p
            role="status"
            className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm text-slate-700 shadow-card backdrop-blur-xl dark:bg-ink-850/90 dark:text-slate-300"
          >
            <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            Loading {place?.name}…
          </p>
        )}
        {content}
        {data && !updating && (
          <p className="sr-only" role="status">
            Showing air quality for {data.place.name}: US AQI {data.report.usAqi ?? "unknown"}.
          </p>
        )}
      </main>
    </div>
  );
}
