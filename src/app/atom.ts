import { atom } from "jotai";
import type { Place } from "@/types/air";

/** The place chosen during this visit. Falls back to the saved place when null. */
export const placeAtom = atom<Place | null>(null);
