import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import useMediaQuery from "../../hooks/useMediaQuery";
import { ExperienceList } from "../../lib/data/common.data";
import type { ExperienceType } from "../../lib/type/common.type";
import {
  formatMonthYearOrPresent,
  getDuration,
} from "../../utils/common/functional.util";
import { SectionHeader, SpeechBubble } from "../atoms";

/* ------------------------------------------------------------------ */
/* Data: one stop per role, oldest first so the road ends at today   */
/* ------------------------------------------------------------------ */

type CompanyStop = {
  company: string;
  companyImage?: string;
  companyURL?: string;
  designation: string;
  city: string;
  from: Date;
  to?: Date;
  quip?: string;
};

const toStop = (role: ExperienceType): CompanyStop => ({
  company: role.company,
  companyImage: role.companyImage,
  companyURL: role.companyURL,
  designation: role.designation,
  city: role.location.split(",")[0].trim(),
  from: role.from,
  to: role.to,
  quip: role.quip,
});

const STOPS = [...ExperienceList].reverse().map(toStop);
const stopKey = (stop: CompanyStop) => `${stop.company}-${stop.designation}`;

const initials = (name: string) => {
  const [first] = name.split(/\s+/);
  if (/^[A-Z]{2,3}$/.test(first)) return first;
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
};

/* ------------------------------------------------------------------ */
/* Card                                                               */
/* ------------------------------------------------------------------ */

const Logo = ({ stop }: { stop: CompanyStop }) => (
  <div
    className={`flex h-12 min-w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl px-2 ${
      stop.companyImage ? "bg-white" : "bg-primary-button-bg"
    }`}
  >
    {stop.companyImage ? (
      <img
        src={stop.companyImage}
        alt=""
        className="max-h-8 w-auto max-w-28 object-contain"
      />
    ) : (
      <span className="text-primary-orange text-lg font-semibold">
        {initials(stop.company)}
      </span>
    )}
  </div>
);

/** Swallowtail cut on the free end of the flag. */
const FLAG_SHAPE = {
  right: "polygon(0 0, 100% 0, 92% 50%, 100% 100%, 0 100%)",
  left: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 8% 50%)",
};

/**
 * A company flag. `side` is the direction the cloth flies from the pole.
 * Unreached flags sit low and grey; reached flags are hoisted and glow.
 */
const Flag = ({
  stop,
  reached,
  side = "right",
  speaking = false,
}: {
  stop: CompanyStop;
  reached: boolean;
  side?: "left" | "right";
  /** Show this stop's one-liner (the latest stop reached). */
  speaking?: boolean;
}) => (
  <motion.div
    animate={{ y: reached ? 0 : 40, opacity: reached ? 1 : 0.45 }}
    transition={{ type: "spring", stiffness: 120, damping: 14 }}
    className={`relative transition-[filter] duration-700 ${
      reached ? "drop-shadow-[0_12px_30px_rgba(250,152,44,0.25)]" : "grayscale"
    }`}
  >
    <motion.div
      animate={{ skewY: [0, 1.5, 0, -1.5, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      style={{
        clipPath: FLAG_SHAPE[side],
        transformOrigin: side === "right" ? "left center" : "right center",
      }}
      className={`bg-primary-button-bg flex flex-col gap-2 py-4 ${
        side === "right" ? "pr-12 pl-5" : "pr-5 pl-12"
      } ${reached ? "bg-gradient-to-br from-[#2e2a26] to-[#1c1b1a]" : ""}`}
    >
      {/* Logo + company in one row */}
      <div className="flex items-center gap-3">
        <Logo stop={stop} />
        {stop.companyURL ? (
          <a
            href={stop.companyURL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-orange text-xl leading-tight hover:underline sm:text-2xl"
          >
            {stop.company}
          </a>
        ) : (
          <p className="text-primary-orange text-xl leading-tight sm:text-2xl">
            {stop.company}
          </p>
        )}
      </div>
      <p className="text-primary-orange/70">{stop.designation}</p>
      <p className="text-sm">
        {formatMonthYearOrPresent(stop.from)} –{" "}
        {formatMonthYearOrPresent(stop.to)}
        <span className="text-primary-grey">
          {" "}
          · {getDuration(stop.from, stop.to)} · 📍 {stop.city}
        </span>
      </p>
    </motion.div>

    <AnimatePresence>
      {speaking && stop.quip && (
        <SpeechBubble
          key={stopKey(stop)}
          text={stop.quip}
          tail={side === "right" ? "left" : "right"}
          className={`-top-3 -translate-y-full ${side === "right" ? "left-4" : "right-4"}`}
        />
      )}
    </AnimatePresence>
  </motion.div>
);

/* ------------------------------------------------------------------ */
/* Desktop: an S-shaped road drawn by the scroll                       */
/* ------------------------------------------------------------------ */

type Point = { x: number; y: number };

/** Smooth S-curve through the points, leaving each one vertically. */
const buildPath = (points: Point[]) =>
  points.reduce((d, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const dy = (p.y - prev.y) / 2;
    return `${d} C ${prev.x} ${prev.y + dy}, ${p.x} ${p.y - dy}, ${p.x} ${p.y}`;
  }, "");

const HONKS = [
  "Beep beep! 🛵💨",
  "Outta my way! 😤",
  "Next stop: your company? 👀",
];

/** Something each city is known for. */
const LANDMARKS: Record<string, string> = {
  Madurai: "🛕",
  Chennai: "🌊",
  Coimbatore: "⛰️",
};

/** A roadside landmark with a green highway sign, lit once reached. */
const Landmark = ({
  city,
  reached,
  className,
}: {
  city: string;
  reached: boolean;
  className: string;
}) => (
  <motion.div
    aria-hidden
    animate={{
      opacity: reached ? 1 : 0.25,
      y: reached ? 0 : 12,
      filter: reached ? "grayscale(0)" : "grayscale(1)",
    }}
    transition={{ type: "spring", stiffness: 120, damping: 14 }}
    className={`absolute -top-32 flex flex-col items-center ${className}`}
  >
    <motion.span
      animate={reached ? { y: [0, -6, 0] } : { y: 0 }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      className="text-6xl drop-shadow-[0_10px_16px_rgba(0,0,0,0.5)]"
    >
      {LANDMARKS[city] ?? "🏙️"}
    </motion.span>
    <span className="mt-2 rounded-md border-2 border-white/80 bg-emerald-700 px-3 py-0.5 text-sm font-semibold tracking-wider text-white uppercase shadow-lg">
      {city}
    </span>
    <span className="h-6 w-1 bg-white/40" />
  </motion.div>
);

/** Short-lived bubble over the scooter. */
const Honk = ({ onDone }: { onDone: () => void }) => {
  const [text] = useState(
    () => HONKS[Math.floor(Math.random() * HONKS.length)],
  );
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1600);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  return (
    <SpeechBubble
      text={text}
      className="bottom-full left-1/2 mb-1 -translate-x-1/2"
    />
  );
};

const RoadTimeline = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [nodes, setNodes] = useState<Point[]>([]);
  const [reachedCount, setReachedCount] = useState(0);

  const carX = useMotionValue(0);
  const carY = useMotionValue(0);
  // The scooter faces the way it's riding.
  const lastX = useRef(0);
  const [facingRight, setFacingRight] = useState(false);
  const [honk, setHonk] = useState(0);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    setSize({ w: box.width, h: box.height });
    setNodes(
      markerRefs.current.map((el) => {
        const r = el?.getBoundingClientRect();
        return r
          ? {
              x: r.left - box.left + r.width / 2,
              y: r.top - box.top + r.height / 2,
            }
          : { x: 0, y: 0 };
      }),
    );
  }, []);

  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [measure]);

  const points: Point[] =
    size.w > 0
      ? [{ x: size.w / 2, y: 0 }, ...nodes, { x: size.w / 2, y: size.h }]
      : [];
  const d = points.length ? buildPath(points) : "";

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 70%", "end 70%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.0005,
  });

  // Move the marker along the road and light up the stops it has passed.
  const follow = useCallback(
    (v: number) => {
      const path = pathRef.current;
      if (!path) return;
      const length = path.getTotalLength();
      const pt = path.getPointAtLength(Math.min(Math.max(v, 0), 1) * length);
      carX.set(pt.x);
      carY.set(pt.y);
      const dx = pt.x - lastX.current;
      if (Math.abs(dx) > 0.5) {
        const right = dx > 0;
        setFacingRight((f) => (f === right ? f : right));
      }
      lastX.current = pt.x;
      const count = nodes.filter((n) => pt.y >= n.y - 6).length;
      setReachedCount((c) => (c === count ? c : count));
    },
    [nodes, carX, carY],
  );
  useMotionValueEvent(progress, "change", follow);
  useLayoutEffect(() => follow(progress.get()), [d, follow, progress]);

  return (
    <div ref={containerRef} className="relative mt-20 mb-10">
      {/* Start and finish signs at the ends of the road */}
      <span className="border-primary-grey/40 bg-secondary-background absolute -top-16 left-1/2 z-10 -translate-x-1/2 rounded-full border-1 px-3 py-1 font-mono text-xs tracking-[0.25em] uppercase">
        Start · {STOPS[0].from.getFullYear()}
      </span>
      <motion.span
        animate={{
          opacity: reachedCount === STOPS.length ? 1 : 0.4,
          scale: reachedCount === STOPS.length ? 1 : 0.9,
        }}
        className="border-primary-orange/60 bg-secondary-background absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-1/2 rounded-full border-1 px-4 py-1.5 text-sm whitespace-nowrap"
      >
        🏁 Next stop: your team?
      </motion.span>
      {/* The road */}
      {d && (
        <svg
          aria-hidden
          width={size.w}
          height={size.h}
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <defs>
            <filter id="road-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* kerbs, then asphalt on top: leaves a thin edge line */}
          <path
            d={d}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={48}
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#181818"
            strokeWidth={44}
            strokeLinecap="round"
          />
          {/* yellow centre line */}
          <path
            d={d}
            fill="none"
            stroke="rgba(250,204,21,0.55)"
            strokeWidth={2.5}
            strokeDasharray="16 14"
            strokeLinecap="round"
          />
          {/* travelled part */}
          <motion.path
            ref={pathRef}
            d={d}
            fill="none"
            stroke="#fa982c"
            strokeWidth={4}
            strokeLinecap="round"
            filter="url(#road-glow)"
            style={{ pathLength: progress }}
          />
          {/* traveller */}
          <motion.circle
            cx={carX}
            cy={carY}
            r={16}
            fill="rgba(250,152,44,0.18)"
          >
            <animate
              attributeName="r"
              values="12;22;12"
              dur="1.8s"
              repeatCount="indefinite"
            />
          </motion.circle>
        </svg>
      )}

      {/* The rider. Click for a honk. */}
      {d && (
        <motion.button
          type="button"
          aria-label="Honk"
          onClick={() => setHonk((n) => n + 1)}
          style={{ x: carX, y: carY }}
          className="absolute top-0 left-0 z-20 -mt-9 -ml-6 flex h-12 w-12 cursor-pointer items-center justify-center"
        >
          <span>
            <motion.span
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 0.4, repeat: Infinity }}
              className="block text-4xl drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
              style={{ scaleX: facingRight ? -1 : 1 }}
            >
              🛵
            </motion.span>
          </span>
          <AnimatePresence>
            {honk > 0 && <Honk key={honk} onDone={() => setHonk(0)} />}
          </AnimatePresence>
        </motion.button>
      )}

      <ol className="relative flex flex-col">
        {STOPS.map((stop, index) => {
          const roadOnLeft = index % 2 === 0;
          const reached = index < reachedCount;
          return (
            <li
              key={stopKey(stop)}
              className="relative h-[26rem] last:h-[17rem]"
            >
              {/* Anchor = the waypoint on the road */}
              <div
                // Fixed offset: just room for the flag above, no dead space.
                className={`absolute top-[13rem] ${roadOnLeft ? "left-1/4" : "left-3/4"}`}
              >
                <div
                  ref={(el) => {
                    markerRefs.current[index] = el;
                  }}
                  className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors duration-500 ${
                    reached
                      ? "border-primary-orange bg-primary-orange"
                      : "border-primary-grey bg-secondary-background"
                  }`}
                />

                {/* Pole */}
                <div
                  className={`absolute bottom-0 left-0 h-48 w-1.5 -translate-x-1/2 rounded-full bg-gradient-to-t transition-colors duration-500 ${
                    reached
                      ? "from-primary-orange/40 to-[#d9d9d9]"
                      : "from-primary-grey/20 to-primary-grey/60"
                  }`}
                >
                  <span
                    className={`absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full transition-colors duration-500 ${
                      reached ? "bg-primary-orange" : "bg-primary-grey"
                    }`}
                  />
                </div>

                {/* City landmark + highway sign on the outer side */}
                <Landmark
                  city={stop.city}
                  reached={reached}
                  className={
                    roadOnLeft ? "right-full mr-16" : "left-full ml-16"
                  }
                />

                {/* Flag, flying away from the road's centre */}
                <div
                  className={`absolute -top-48 w-[min(31rem,40vw)] ${
                    roadOnLeft ? "left-0.5" : "right-0.5"
                  }`}
                >
                  <Flag
                    stop={stop}
                    reached={reached}
                    speaking={index === reachedCount - 1}
                    side={roadOnLeft ? "right" : "left"}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Phones: a vertical line drawn by the scroll                         */
/* ------------------------------------------------------------------ */

const LineTimeline = () => {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 70%", "end 70%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [current, setCurrent] = useState(-1);

  return (
    <ol ref={listRef} className="relative flex flex-col gap-14 pt-10 pl-10">
      <span className="bg-primary-grey/30 absolute top-0 bottom-0 left-3 w-[2px]" />
      <motion.span
        style={{ scaleY }}
        className="bg-primary-orange absolute top-0 bottom-0 left-3 w-[3px] origin-top shadow-[0_0_10px_rgba(250,152,44,0.7)]"
      />
      {STOPS.map((stop, index) => (
        <motion.li
          key={stopKey(stop)}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          onViewportEnter={() => setCurrent(index)}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative"
        >
          <span className="border-primary-orange bg-secondary-background absolute top-8 -left-[2.1rem] h-4 w-4 rounded-full border-2" />
          <Flag stop={stop} reached speaking={index === current} />
        </motion.li>
      ))}
    </ol>
  );
};

const Experience = () => {
  const isWide = useMediaQuery("(min-width: 768px)");
  return (
    <div className="flex w-full flex-col gap-6 px-4 py-6 sm:px-8 lg:px-12 lg:py-8 2xl:px-20">
      <SectionHeader
        index="02 · Experience"
        title="Experience"
        subtitle="Three stops, three cities, one very loyal scooter 🛵"
      />
      {isWide ? <RoadTimeline /> : <LineTimeline />}
    </div>
  );
};

export default Experience;
