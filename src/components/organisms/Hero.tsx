import {
  AnimatePresence,
  motion,
  useAnimate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import IconComponent from "../../assets/icons/IconComponent";
import { Profile } from "../../assets/images";
import { SkillImage, type SkillKey } from "../../lib/data/common.data";
import { PROFILE, SOCIALS } from "../../lib/data/profile.data";
import { tour, useTourStep } from "../../lib/tour";
import {
  CountUp,
  DownloadCV,
  Magnetic,
  SpeechBubble,
  Typewriter,
} from "../atoms";

const ease = [0.22, 1, 0.36, 1] as const;

/** Tech badges floating around the avatar: position + bob timing. */
const ORBIT: { skill: SkillKey; className: string; delay: number }[] = [
  { skill: "react", className: "top-[18%] left-[6%]", delay: 0 },
  { skill: "spring", className: "top-[8%] right-[6%]", delay: 0.6 },
  { skill: "java", className: "top-[45%] right-[2%]", delay: 1.2 },
  { skill: "postgresql", className: "top-[55%] left-[4%]", delay: 1.8 },
];

/** What the avatar says each time it's poked. */
const POKES = [
  "Hi! I turn ☕ into Java.",
  "Yes, I can center a div. Vertically too.",
  "It works on my machine™ … and in prod.",
  "Ctrl + S is my cardio 💪",
  "I speak fluent Spring Boot 🍃",
  "Okay, that tickles 😆",
  "Now scroll down, there's a flowchart 👇",
];

const STACK = [
  { icon: "webApp", text: "Web" },
  { icon: "mobileApp", text: "Mobile" },
  { icon: "backend", text: "Backend" },
];

/** Starts (or stops) the guided tour of the page. */
const TourButton = () => {
  const touring = useTourStep() !== "idle";
  return (
    <Magnetic>
      <button
        type="button"
        onClick={() => (touring ? tour.stop() : tour.start())}
        className="group bg-primary-orange text-secondary-background relative flex h-[42px] cursor-pointer items-center gap-2 overflow-hidden rounded-xl px-4 shadow-[0_8px_24px_-6px_rgba(250,152,44,0.7)] transition-transform hover:-translate-y-0.5"
      >
        {/* A shine that sweeps across now and then */}
        <motion.span
          aria-hidden
          animate={{ x: ["-120%", "220%"] }}
          transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 3 }}
          className="absolute inset-y-0 w-1/3 -skew-x-12 bg-white/40"
        />
        <span className="relative text-sm">{touring ? "■" : "▶"}</span>
        <span className="relative">
          {touring ? "Stop tour" : "Take the tour"}
        </span>
      </button>
    </Magnetic>
  );
};

const Hero = () => {
  const ref = useRef<HTMLDivElement>(null);

  // Scroll parallax: background words drift faster than the avatar.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const wordsY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const avatarY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Pointer tilt for the avatar (mouse only).
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-1, 1], [-8, 8]), {
    stiffness: 120,
    damping: 15,
  });
  const rotateX = useSpring(useTransform(py, [-1, 1], [6, -6]), {
    stiffness: 120,
    damping: 15,
  });
  // Poke the avatar: it wiggles and says something.
  const [avatarScope, animateAvatar] = useAnimate<HTMLButtonElement>();
  const [pokes, setPokes] = useState(0);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setHint(true), 2600);
    return () => window.clearTimeout(timer);
  }, []);
  const poke = () => {
    setPokes((n) => n + 1);
    animateAvatar(
      avatarScope.current,
      { rotate: [0, -4, 4, -2, 0], scale: [1, 1.04, 0.98, 1] },
      { duration: 0.5 },
    );
  };
  const bubble =
    pokes > 0
      ? POKES[(pokes - 1) % POKES.length]
      : hint
        ? "Psst… poke me 👆"
        : null;

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px.set((e.clientX / window.innerWidth) * 2 - 1);
    py.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden"
    >
      {/* Giant outlined words in the background */}
      <motion.div
        aria-hidden
        style={{ y: wordsY, opacity: fade }}
        className="pointer-events-none absolute inset-x-0 top-[58%] flex flex-col items-center leading-[0.85] select-none sm:top-[55%] lg:top-[8%]"
      >
        {["FULL-STACK", "SOFTWARE", "ENGINEER"].map((word, i) => (
          <motion.span
            key={word}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 + i * 0.15, ease }}
            className="hero-outline text-[clamp(3rem,14vw,9.5rem)] whitespace-nowrap"
          >
            {word}
          </motion.span>
        ))}
      </motion.div>

      <div className="relative grid w-full grid-cols-1 items-center gap-6 px-4 pt-24 pb-10 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.15fr_auto_1fr] lg:gap-4 lg:px-12 lg:pt-24 lg:pb-12 2xl:px-20">
        {/* Intro */}
        <div className="z-10 flex flex-col items-center gap-5 text-center lg:items-start lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
            className="text-2xl sm:text-3xl"
          >
            <motion.span
              className="inline-block origin-[70%_70%]"
              animate={{ rotate: [0, 18, -8, 18, 0] }}
              transition={{
                duration: 1.6,
                delay: 1,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              👋
            </motion.span>{" "}
            Hello, I'm
          </motion.p>

          <h1 className="text-primary-orange flex flex-wrap justify-center gap-x-4 text-5xl leading-none sm:text-6xl lg:justify-start xl:text-7xl">
            {PROFILE.shortName.split(" ").map((part, i) => (
              <span key={part} className="overflow-hidden pb-2">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.45 + i * 0.12, ease }}
                >
                  {part}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="min-h-[2.6em] text-2xl leading-snug sm:text-3xl lg:min-h-[2.8em]"
          >
            I'm a{" "}
            <Typewriter words={PROFILE.roles} className="text-primary-orange" />
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.05, ease }}
            className="text-primary-font/80 max-w-md text-base sm:text-lg"
          >
            {PROFILE.summary}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.2, ease }}
            className="flex flex-wrap items-center justify-center gap-4 lg:justify-start"
          >
            <DownloadCV />
            <Magnetic>
              <a
                href="#contact"
                className="group border-primary-grey/60 hover:border-primary-orange hover:text-primary-orange flex h-[42px] items-center gap-2 rounded-xl border-1 px-4 transition-colors"
              >
                Let's talk
                <IconComponent
                  iconName="rightArrow"
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </Magnetic>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 14,
                delay: 1.3,
              }}
            >
              <TourButton />
            </motion.div>
            {SOCIALS.map((social, i) => (
              <motion.div
                key={social.label}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 14,
                  delay: 1.35 + i * 0.1,
                }}
              >
                <Magnetic strength={0.5}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="border-primary-grey/60 hover:border-primary-orange flex h-11 w-11 items-center justify-center rounded-xl border-1 p-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(250,152,44,0.25)]"
                  >
                    <img src={social.icon} alt="" className="h-full w-full" />
                  </a>
                </Magnetic>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Avatar */}
        <motion.div
          style={{ y: avatarY }}
          className="relative mx-auto h-[44svh] max-h-[460px] w-full max-w-[360px] self-end sm:h-[52svh] sm:max-h-[560px] sm:max-w-[440px] lg:h-[86svh] lg:max-h-none lg:w-[min(44vw,720px)] lg:max-w-none"
        >
          <div
            aria-hidden
            className="bg-primary-orange/25 absolute inset-x-[10%] top-[15%] bottom-0 rounded-full blur-[90px]"
          />
          <button
            ref={avatarScope}
            type="button"
            onClick={poke}
            aria-label={`Poke ${PROFILE.shortName}`}
            className="relative h-full w-full origin-bottom cursor-pointer"
          >
            <motion.img
              src={Profile}
              alt={PROFILE.name}
              initial={{ opacity: 0, y: 80, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.1, delay: 0.5, ease }}
              style={{ rotateX, rotateY, transformPerspective: 1000 }}
              className="relative h-full w-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
              draggable={false}
            />
          </button>
          <AnimatePresence mode="wait">
            {bubble && (
              <SpeechBubble
                key={bubble}
                text={bubble}
                className="top-[4%] left-1/2 -translate-x-1/2 lg:top-[10%]"
              />
            )}
          </AnimatePresence>
          {ORBIT.map((item, i) => (
            <motion.div
              key={item.skill}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 12,
                delay: 1.4 + i * 0.12,
              }}
              className={`absolute ${item.className}`}
            >
              <motion.img
                src={SkillImage[item.skill]}
                alt={item.skill}
                animate={{ y: [0, -12, 0] }}
                transition={{
                  duration: 4,
                  delay: item.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.2, rotate: 8 }}
                className="h-10 w-10 rounded-xl shadow-lg sm:h-12 sm:w-12 lg:h-14 lg:w-14"
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 1.3, ease }}
          className="z-10 flex flex-col items-center gap-6 lg:items-end lg:text-right"
        >
          <div className="grid w-full max-w-md grid-cols-3 gap-3 lg:max-w-none lg:grid-cols-1 lg:gap-5">
            {PROFILE.stats.map((stat) => (
              <div
                key={stat.label}
                className="border-primary-grey/30 bg-primary-button-bg/40 flex flex-col items-center rounded-2xl border-1 p-3 backdrop-blur-sm lg:items-end lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
              >
                <CountUp
                  to={stat.value}
                  suffix={stat.suffix}
                  className="text-primary-orange text-3xl sm:text-4xl lg:text-6xl"
                />
                <span className="text-primary-grey text-xs sm:text-sm">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-end">
            <span className="text-primary-grey mr-1 text-sm lg:mr-0 lg:w-full lg:text-right">
              Across
            </span>
            {STACK.map((item, i) => (
              <motion.span
                key={item.text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6 + i * 0.1 }}
                whileHover={{ y: -3 }}
                className="group border-primary-grey/40 hover:border-primary-orange bg-primary-button-bg/40 flex items-center gap-1.5 rounded-full border-1 py-1 pr-3 pl-1.5 text-sm backdrop-blur-sm transition-colors"
              >
                <span className="bg-primary-orange/15 text-primary-orange group-hover:bg-primary-orange group-hover:text-secondary-background flex h-7 w-7 items-center justify-center rounded-full transition-colors">
                  <IconComponent iconName={item.icon} className="!text-lg" />
                </span>
                {item.text}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.a
        href="#skill"
        aria-label="Scroll to skills"
        style={{ opacity: fade }}
        className="border-primary-grey/60 absolute bottom-6 left-1/2 hidden h-10 w-6 -translate-x-1/2 justify-center rounded-full border-2 pt-2 [@media(min-height:700px)]:lg:flex"
      >
        <motion.span
          animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="bg-primary-orange h-2 w-1 rounded-full"
        />
      </motion.a>
    </div>
  );
};

export default Hero;
