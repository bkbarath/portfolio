import { useSyncExternalStore } from "react";

/**
 * Guided tour shared by the sections. The TourGuide component moves the
 * page between stops; each section reacts to its own stop (Skills replays
 * the flowchart, Projects flips channels, Contact says hi).
 */
export type TourStep = "idle" | "skill" | "experience" | "project" | "contact";

export const TOUR_STOPS: Exclude<TourStep, "idle">[] = [
  "skill",
  "experience",
  "project",
  "contact",
];

let step: TourStep = "idle";
const listeners = new Set<() => void>();

const set = (next: TourStep) => {
  if (next === step) return;
  step = next;
  listeners.forEach((listener) => listener());
};

export const tour = {
  start: () => set(TOUR_STOPS[0]),
  stop: () => set("idle"),
  /** Move to the stop after `from` (ignored if the tour already moved on). */
  next: (from: TourStep) => {
    if (step !== from) return;
    const i = TOUR_STOPS.indexOf(from as (typeof TOUR_STOPS)[number]);
    set(TOUR_STOPS[i + 1] ?? "idle");
  },
  get: () => step,
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTourStep = (): TourStep =>
  useSyncExternalStore(subscribe, tour.get, () => "idle");
