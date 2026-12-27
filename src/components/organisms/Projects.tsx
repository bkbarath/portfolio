import { AnimatePresence, motion, type Variants } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import IconComponent from "../../assets/icons/IconComponent";
import { SkillImage } from "../../lib/data/common.data";
import { PROJECTS, type ProjectType } from "../../lib/data/profile.data";
import { tour, useTourStep } from "../../lib/tour";
import { SectionHeader } from "../atoms";

/** How long each project stays on screen before auto-advancing. */
const AUTO_ADVANCE_MS = 7000;

/** What a project looks like on screen: its screenshot, or its artwork. */
const ProjectVisual = ({
  project,
  large = false,
}: {
  project: ProjectType;
  large?: boolean;
}) =>
  project.image ? (
    <img
      src={project.image}
      alt={`${project.title} preview`}
      draggable={false}
      className="h-full w-full object-cover object-top"
    />
  ) : (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${project.accent}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] bg-[size:18px_18px] opacity-40" />
      <span
        className={`drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] ${large ? "text-8xl sm:text-9xl" : "text-5xl"}`}
      >
        {project.glyph}
      </span>
    </div>
  );

/* Old-TV switch: the picture collapses to a line and blinks out,
   the next one flashes in as a line and opens up. */
const crt: Variants = {
  initial: { scaleY: 0.004, scaleX: 0.5, opacity: 0, filter: "brightness(3)" },
  animate: {
    scaleY: [0.004, 0.004, 1],
    scaleX: [0.5, 1, 1],
    opacity: [0, 1, 1],
    filter: ["brightness(3)", "brightness(3)", "brightness(1)"],
    transition: { duration: 0.6, times: [0, 0.35, 1], ease: "easeOut" },
  },
  exit: {
    scaleY: [1, 0.004, 0.004],
    scaleX: [1, 1, 0],
    opacity: [1, 1, 0],
    filter: ["brightness(1)", "brightness(2.5)", "brightness(3)"],
    transition: { duration: 0.35, times: [0, 0.6, 1], ease: "easeIn" },
  },
};

const Projects = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // The TV can be switched off. Nobody should, but you can.
  const [powered, setPowered] = useState(true);
  const tourStep = useTourStep();
  const touring = tourStep === "project";

  // Guided tour: flip through every channel, then hand over to Contact.
  useEffect(() => {
    if (!touring) return;
    const HOLD = 3800;
    const timers = PROJECTS.map((_, i) =>
      window.setTimeout(
        () => {
          setPowered(true);
          setActive(i);
        },
        1000 + i * HOLD,
      ),
    );
    timers.push(
      window.setTimeout(
        () => tour.next("project"),
        1000 + PROJECTS.length * HOLD,
      ),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [touring]);
  const stripRef = useRef<HTMLUListElement>(null);
  const project = PROJECTS[active];

  const select = useCallback((index: number) => {
    setActive((index + PROJECTS.length) % PROJECTS.length);
  }, []);

  // Auto-advance like a channel loop, paused while the visitor interacts.
  useEffect(() => {
    if (paused || !powered || touring) return;
    const timer = window.setTimeout(() => select(active + 1), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, powered, touring, select]);

  // Keep the active thumbnail visible in the strip (without moving the page).
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !item) return;
    const target = item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2;
    strip.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      className="flex w-full flex-col gap-6 px-4 py-6 sm:px-8 lg:px-12 lg:py-8 2xl:px-20"
    >
      <SectionHeader
        index="03 · Projects"
        title="Projects"
        subtitle="Shipped thoughts and sleepless nights."
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
        {/* ---------------- The TV ----------------
            min-w-0 stops the wide ticker from stretching the column. */}
        <div className="relative min-w-0">
          {/* Bezel */}
          <div className="rounded-[1.75rem] border-1 border-white/10 bg-gradient-to-b from-[#2d2d2d] to-[#151515] p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.6),0_0_60px_rgba(250,152,44,0.12)] sm:p-3.5">
            {/* Screen */}
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
              <AnimatePresence mode="wait" initial={false}>
                {powered && (
                  <motion.a
                    key={project.title}
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      project.url ? `Open ${project.title}` : project.title
                    }
                    variants={crt}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className={`absolute inset-0 block ${project.url ? "cursor-pointer" : "pointer-events-none"}`}
                  >
                    <ProjectVisual project={project} large />
                  </motion.a>
                )}
              </AnimatePresence>

              {/* A blink of static between channels */}
              {powered && (
                <motion.div
                  key={`static-${active}`}
                  aria-hidden
                  initial={{ opacity: 0.9 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: "easeIn" }}
                  className="tv-static pointer-events-none absolute inset-0 mix-blend-screen"
                />
              )}

              {/* Switched off: snooze screen, click anywhere to wake it */}
              <AnimatePresence>
                {!powered && (
                  <motion.button
                    type="button"
                    onClick={() => setPowered(true)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.3 }}
                    className="absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-center gap-2 text-center"
                  >
                    <motion.span
                      animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2.4, repeat: Infinity }}
                      className="text-primary-grey font-mono text-2xl sm:text-4xl"
                    >
                      z z z
                    </motion.span>
                    <span className="text-primary-grey font-mono text-xs sm:text-sm">
                      The TV is napping. Press ⏻ (or here) to wake it.
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* CRT texture: scanlines, vignette and a slow glare */}
              <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.12)_0px,rgba(0,0,0,0.12)_1px,transparent_2px,transparent_4px)]" />
              <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.55)]" />
              <motion.div
                aria-hidden
                animate={{ y: ["-100%", "220%"] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-white/5 to-transparent"
              />

              {/* On-screen display */}
              <AnimatePresence>
                {powered && (
                  <motion.span
                    key={`osd-${active}`}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ delay: 1.6, duration: 0.6 }}
                    className="pointer-events-none absolute top-3 left-4 font-mono text-lg text-green-300 [text-shadow:0_0_8px_rgba(134,239,172,0.9)] sm:text-2xl"
                  >
                    CH {String(active + 1).padStart(2, "0")}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Channel buttons on the screen edges */}
              {powered &&
                (["prev", "next"] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    aria-label={
                      dir === "prev" ? "Previous project" : "Next project"
                    }
                    onClick={() => select(active + (dir === "prev" ? -1 : 1))}
                    className={`hover:bg-primary-orange absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-xl text-white opacity-70 backdrop-blur transition hover:opacity-100 ${
                      dir === "prev" ? "left-3" : "right-3"
                    }`}
                  >
                    <IconComponent
                      iconName="rightArrow"
                      className={dir === "prev" ? "rotate-180" : ""}
                    />
                  </button>
                ))}
            </div>

            {/* Bezel footer: brand + power LED + auto-play progress */}
            <div className="flex items-center gap-3 px-2 pt-2.5">
              <span className="text-primary-grey text-xs tracking-[0.3em] uppercase">
                BPK·TV
              </span>
              <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.span
                  key={`progress-${active}-${paused}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: paused || !powered ? 0 : 1 }}
                  transition={{
                    duration: paused ? 0.2 : AUTO_ADVANCE_MS / 1000,
                    ease: "linear",
                  }}
                  className="bg-primary-orange/70 absolute inset-0 origin-left"
                />
              </span>
              <motion.button
                type="button"
                onClick={() => setPowered((on) => !on)}
                whileTap={{ scale: 0.85 }}
                aria-label={powered ? "Switch the TV off" : "Switch the TV on"}
                aria-pressed={powered}
                title={powered ? "Don't you dare" : "Wake it up"}
                className="group/power flex cursor-pointer items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs transition-colors hover:bg-white/10"
              >
                <span
                  className={`h-2 w-2 rounded-full transition-colors ${
                    powered
                      ? "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.9)]"
                      : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]"
                  }`}
                />
                <span className="text-primary-grey group-hover/power:text-primary-font">
                  ⏻
                </span>
              </motion.button>
            </div>
          </div>

          {/* TV-guide ticker */}
          <div className="border-primary-grey/30 mt-3 overflow-hidden rounded-lg border-1 bg-black/30 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] py-1.5">
            <div className="marquee flex w-max gap-10 font-mono text-xs whitespace-nowrap">
              {[0, 1].map((copy) => (
                <span
                  key={copy}
                  aria-hidden={copy === 1}
                  className="flex gap-10"
                >
                  <span>
                    <span className="text-red-400">● NOW</span>{" "}
                    {powered
                      ? `${project.title} — ${project.tvQuip ?? project.tagline}`
                      : "nothing. the TV is off 😴"}
                  </span>
                  <span>
                    <span className="text-primary-orange">NEXT</span>{" "}
                    {PROJECTS[(active + 1) % PROJECTS.length].title}
                  </span>
                  <span className="text-primary-grey">
                    LATER: new side project, probably at 2 a.m. ☕
                  </span>
                  <span className="text-primary-grey">
                    ADS: none. you're welcome.
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ---------------- Details ---------------- */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={project.title}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-primary-grey text-sm">
                {project.context}
              </span>
              {project.featured && (
                <span className="bg-primary-orange text-secondary-background rounded-full px-3 py-0.5 text-xs">
                  ★ Featured
                </span>
              )}
            </div>
            <div>
              <h3 className="text-primary-orange text-4xl sm:text-5xl">
                {project.title}
              </h3>
              <p className="text-primary-font/80 mt-1 text-lg">
                {project.tagline}
              </p>
            </div>

            <ul className="marker:text-primary-orange flex list-disc flex-col gap-1.5 pl-5">
              {project.highlights.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-2">
              {project.stack.map((skill) => (
                <img
                  key={skill}
                  src={SkillImage[skill]}
                  alt={skill}
                  title={skill}
                  className="h-8 w-8 transition-transform hover:-translate-y-1"
                />
              ))}
              {project.extraStack?.map((tech) => (
                <span
                  key={tech}
                  className="border-primary-grey/40 rounded-full border-1 px-2.5 py-0.5 text-xs"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-primary-orange text-secondary-background flex items-center gap-2 rounded-xl px-4 py-2 transition-transform hover:-translate-y-0.5"
                >
                  {project.title}
                  <IconComponent
                    iconName="rightArrow"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </a>
              )}
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-primary-grey/50 hover:border-primary-orange hover:text-primary-orange flex items-center gap-2 rounded-xl border-1 px-4 py-2 transition-colors"
                >
                  <IconComponent iconName="github" className="!text-lg" /> Code
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------------- Channel strip ---------------- */}
      <ul
        ref={stripRef}
        aria-label="Projects"
        className="-mx-4 hidden snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pt-2 pb-4 sm:-mx-8 sm:flex sm:px-8 lg:-mx-12 lg:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {PROJECTS.map((item, index) => {
          const isActive = index === active;
          return (
            <li key={item.title} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => select(index)}
                aria-current={isActive ? "true" : undefined}
                className={`group relative flex w-60 cursor-pointer flex-col gap-2 text-left transition-all duration-500 sm:w-72 ${
                  isActive ? "" : "opacity-55 hover:opacity-100"
                }`}
              >
                <span
                  className={`relative block aspect-video w-full overflow-hidden rounded-xl border-2 transition-all duration-500 ${
                    isActive
                      ? "border-primary-orange shadow-[0_0_30px_rgba(250,152,44,0.35)]"
                      : "border-white/10 group-hover:-translate-y-1"
                  }`}
                >
                  <span className="absolute inset-0 block transition-transform duration-500 group-hover:scale-105">
                    <ProjectVisual project={item} />
                  </span>
                  <span className="absolute top-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-green-300">
                    CH {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2 px-1">
                  <span className={isActive ? "text-primary-orange" : ""}>
                    {item.title}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="project-on-air"
                      className="text-primary-orange flex items-center gap-1 text-xs"
                    >
                      <span className="bg-primary-orange h-1.5 w-1.5 animate-pulse rounded-full" />
                      On air
                    </motion.span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Projects;
