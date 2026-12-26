import type { ReactNode } from "react";

/**
 * The first screen: cards in two side columns framing the globe.
 * On phones and tablets a band at the top shows the globe instead.
 */
export function Stage({ left, center, right, id }: { left: ReactNode; center?: ReactNode; right: ReactNode; id?: string }) {
  return (
    <section
      id={id}
      className="grid scroll-mt-28 gap-4 md:grid-cols-2 lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-6"
    >
      <div className="globe-band md:col-span-2 lg:hidden" aria-hidden />
      <div className="flex min-w-0 flex-col gap-4">{left}</div>
      <div className="hidden h-full flex-col items-center justify-end pb-2 lg:flex">{center}</div>
      <div className="flex min-w-0 flex-col gap-4">{right}</div>
    </section>
  );
}
