import { animate, AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import useMediaQuery from "../../../hooks/useMediaQuery";
import {
  TOUR_STOPS,
  tour,
  useTourStep,
  type TourStep,
} from "../../../lib/tour";

const LABELS: Record<Exclude<TourStep, "idle">, string> = {
  skill: "Watching the build",
  experience: "Riding the road",
  project: "Flipping channels",
  contact: "Your turn!",
};

const docTop = (id: string) => {
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + window.scrollY : 0;
};

/** Scroll so the section sits in the middle of the screen (or its top, if
    it's taller than the screen). */
const centreOn = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const top = docTop(id);
  const spare = window.innerHeight - el.offsetHeight;
  window.scrollTo({
    top: spare > 0 ? top - spare / 2 : top,
    behavior: "smooth",
  });
};

/** Slowly scroll through a section, top to bottom. Resolves when done. */
const ride = (id: string, seconds: number, overshoot = 0) => {
  const el = document.getElementById(id);
  if (!el) return { stop: () => {}, done: Promise.resolve() };
  const from = window.scrollY;
  const to =
    docTop(id) + el.offsetHeight - window.innerHeight * (1 - overshoot);
  let finish = () => {};
  const done = new Promise<void>((resolve) => (finish = resolve));
  const controls = animate(from, Math.max(from, to), {
    duration: seconds,
    ease: "easeInOut",
    onUpdate: (top) => window.scrollTo({ top, behavior: "instant" }),
    onComplete: finish,
  });
  return { stop: () => controls.stop(), done };
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Drives the guided tour: moves the page to each stop and decides when a
 * stop is over (Skills and Projects end their own stops). Any wheel, touch
 * or key from the visitor hands control back to them.
 */
const TourGuide = () => {
  const step = useTourStep();
  const wide = useMediaQuery("(min-width: 1024px)");

  // The visitor grabbing the page ends the tour.
  useEffect(() => {
    if (step === "idle") return;
    const stop = () => tour.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", onKey);
    };
  }, [step]);

  useEffect(() => {
    let cancelled = false;
    let stopRide = () => {};

    const run = async () => {
      switch (step) {
        case "skill":
          if (wide) {
            // The flowchart replays itself and calls next() when done.
            centreOn("skill");
          } else {
            window.scrollTo({ top: docTop("skill"), behavior: "smooth" });
            await wait(900);
            if (cancelled) return;
            const r = ride("skill", 14);
            stopRide = r.stop;
            await r.done;
            if (!cancelled) tour.next("skill");
          }
          break;
        case "experience": {
          window.scrollTo({ top: docTop("experience"), behavior: "smooth" });
          await wait(1100);
          if (cancelled) return;
          // The road finishes when its end is 70% down the screen, so ride a
          // little past the section for the scooter to reach the flag.
          const r = ride("experience", wide ? 12 : 10, 0.4);
          stopRide = r.stop;
          await r.done;
          await wait(1200);
          if (!cancelled) tour.next("experience");
          break;
        }
        case "project":
          // Projects flips through its channels and calls next().
          centreOn("project");
          break;
        case "contact":
          window.scrollTo({ top: docTop("contact"), behavior: "smooth" });
          await wait(7000);
          if (!cancelled) tour.next("contact");
          break;
      }
    };
    run();

    return () => {
      cancelled = true;
      stopRide();
    };
  }, [step, wide]);

  return (
    <AnimatePresence>
      {step !== "idle" && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          role="status"
          className="border-primary-orange/50 bg-secondary-background/80 fixed top-[4.25rem] left-1/2 z-[10001] flex -translate-x-1/2 items-center gap-3 rounded-full border-1 py-1.5 pr-1.5 pl-4 whitespace-nowrap shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:top-4 sm:right-4 sm:left-auto sm:translate-x-0 lg:right-auto lg:left-1/2 lg:-translate-x-1/2"
        >
          <span className="text-sm whitespace-nowrap">
            🎬 <span className="max-sm:hidden">Tour · </span>
            <span className="text-primary-orange">{LABELS[step]}</span>
          </span>
          <span className="flex gap-1" aria-hidden>
            {TOUR_STOPS.map((stop) => (
              <span
                key={stop}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  stop === step
                    ? "bg-primary-orange w-4"
                    : TOUR_STOPS.indexOf(stop) < TOUR_STOPS.indexOf(step)
                      ? "bg-primary-orange/60 w-1.5"
                      : "w-1.5 bg-white/20"
                }`}
              />
            ))}
          </span>
          <button
            type="button"
            onClick={() => tour.stop()}
            className="hover:bg-primary-orange hover:text-secondary-background cursor-pointer rounded-full bg-white/10 px-3 py-1 text-xs transition-colors"
          >
            Stop
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TourGuide;
