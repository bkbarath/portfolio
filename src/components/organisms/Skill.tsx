import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { useEffect, useRef, useState, type FC } from "react";
import type { IconType } from "react-icons";
import {
  TbBrush,
  TbBulb,
  TbCloudUpload,
  TbCode,
  TbHammer,
  TbPackage,
  TbRocket,
  TbServer2,
  TbTerminal2,
  TbTestPipe,
} from "react-icons/tb";
import useMediaQuery from "../../hooks/useMediaQuery";
import { tour, useTourStep } from "../../lib/tour";
import { SkillImage, SkillsList } from "../../lib/data/common.data";
import { SectionHeader, SpeechBubble } from "../atoms";

/* ─── Flowchart model ─────────────────────────────────────────────
   Drawn on a fixed 1200×700 canvas that is scaled to fit. The build
   packet runs along MAIN_POINTS through every node's centre:

     Idea → Get started → Code → Build
                                   ↓
            Test ◇ ← Polish  ←  Store
              ↓ pass   (fail → back to Code)
            Host → Live
*/

const CANVAS = { w: 1200, h: 700 };

type Shape = "terminal" | "process" | "rack" | "decision" | "browser";

type FlowNode = {
  id: string;
  label: string;
  icon: IconType;
  shape: Shape;
  x: number;
  y: number;
  /** Distance along MAIN_POINTS where the packet reaches this node. */
  at: number;
  /** Index into SkillsList for the tools shown inside, if any. */
  step?: number;
  /** What the node says while the packet is inside it. */
  quip: string;
};

const NODES: FlowNode[] = [
  {
    id: "idea",
    label: "Idea",
    icon: TbBulb,
    shape: "terminal",
    x: 110,
    y: 110,
    at: 0,
    quip: "What if…? 💡",
  },
  {
    id: "start",
    label: "Get started",
    icon: TbTerminal2,
    shape: "process",
    x: 360,
    y: 110,
    at: 250,
    step: 0,
    quip: "npm install… ☕ brb",
  },
  {
    id: "code",
    label: "Code",
    icon: TbCode,
    shape: "process",
    x: 640,
    y: 110,
    at: 530,
    step: 1,
    quip: "// TODO: fix later",
  },
  {
    id: "build",
    label: "Build",
    icon: TbHammer,
    shape: "process",
    x: 920,
    y: 110,
    at: 810,
    step: 2,
    quip: "Compiling… 🔨 again",
  },
  {
    id: "store",
    label: "Store",
    icon: TbServer2,
    shape: "rack",
    x: 920,
    y: 350,
    at: 1050,
    step: 3,
    quip: "SELECT * FROM coffee;",
  },
  {
    id: "polish",
    label: "Polish",
    icon: TbBrush,
    shape: "process",
    x: 640,
    y: 350,
    at: 1330,
    step: 4,
    quip: "1px to the left… 🎨",
  },
  {
    id: "test",
    label: "Test",
    icon: TbTestPipe,
    shape: "decision",
    x: 360,
    y: 350,
    at: 1610,
    step: 5,
    quip: "✅ All green. Ship it!",
  },
  {
    id: "host",
    label: "Host",
    icon: TbCloudUpload,
    shape: "process",
    x: 360,
    y: 590,
    at: 1850,
    step: 6,
    quip: "Deploying on a Friday 😬",
  },
  {
    id: "live",
    label: "Live",
    icon: TbRocket,
    shape: "browser",
    x: 640,
    y: 590,
    at: 2130,
    quip: "It works! 🎉 (somehow)",
  },
];

const FAIL_QUIP = "❌ 1 test failed. Who wrote this?!";
const TEST_INDEX = NODES.findIndex((n) => n.id === "test");
const CODE_INDEX = NODES.findIndex((n) => n.id === "code");
const LIVE_INDEX = NODES.length - 1;

type Point = [number, number];

const MAIN_POINTS: Point[] = [
  [110, 110],
  [920, 110],
  [920, 350],
  [360, 350],
  [360, 590],
  [640, 590],
];
const FAIL_POINTS: Point[] = [
  [360, 244],
  [360, 205],
  [640, 205],
  [640, 168],
];

const toPath = (points: Point[]) =>
  `M${points.map((p) => p.join(",")).join(" L")}`;
const lengthOf = (points: Point[]) =>
  points
    .slice(1)
    .reduce(
      (sum, [x, y], i) =>
        sum + Math.abs(x - points[i][0]) + Math.abs(y - points[i][1]),
      0,
    );

const MAIN_PATH = toPath(MAIN_POINTS);
const TOTAL = lengthOf(MAIN_POINTS);

/** Visible arrows between node edges. */
const EDGES = [
  "M185,110 H240",
  "M475,110 H520",
  "M755,110 H800",
  "M920,160 V244",
  "M803,350 H760",
  "M522,350 H472",
  "M360,458 V534",
  "M475,590 H532",
];

/** Point on a right-angled polyline at a given distance from its start. */
const pointAt = (points: Point[], distance: number): Point => {
  let left = distance;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const length = Math.abs(x2 - x1) + Math.abs(y2 - y1);
    if (left <= length) {
      const t = length === 0 ? 0 : left / length;
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    }
    left -= length;
  }
  return points[points.length - 1];
};

type Status = "idle" | "done" | "active" | "failing";

const toolsOf = (node: FlowNode) =>
  node.step === undefined ? [] : SkillsList[node.step].list;

/* ─── Bits ───────────────────────────────────────────────────── */

const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const reach = i % 2 ? 120 : 85;
  return {
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach - 30,
    rotate: i * 47,
    color: ["#fa982c", "#34d399", "#f87171", "#60a5fa", "#facc15"][i % 5],
    round: i % 3 === 0,
  };
});

const Confetti = () => (
  <div
    aria-hidden
    className="pointer-events-none absolute top-1/2 left-1/2 z-20"
  >
    {CONFETTI.map((piece, i) => (
      <motion.span
        key={i}
        initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
        animate={{
          x: piece.x,
          y: [0, piece.y, piece.y + 60],
          opacity: [1, 1, 0],
          rotate: piece.rotate,
          scale: 1,
        }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className={`absolute h-2.5 w-1.5 ${piece.round ? "rounded-full" : "rounded-[1px]"}`}
        style={{ backgroundColor: piece.color }}
      />
    ))}
  </div>
);

const ToolIcons: FC<{ node: FlowNode; active: boolean; named?: boolean }> = ({
  node,
  active,
  named = false,
}) => (
  <ul
    className={`flex flex-wrap justify-center ${named ? "gap-3" : "gap-1.5"}`}
  >
    {toolsOf(node).map((tool, i) => (
      <motion.li
        key={tool.name}
        animate={active ? { y: [0, -6, 0] } : { y: 0 }}
        transition={{ duration: 0.45, delay: i * 0.05 }}
        className="flex flex-col items-center gap-1"
        title={tool.name}
      >
        <img
          src={SkillImage[tool.image]}
          alt={named ? "" : tool.name}
          draggable={false}
          className={`${named ? "h-10 w-10" : "h-7 w-7"} drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]`}
        />
        {named && (
          <span className="text-primary-font/80 text-[0.65rem] leading-tight">
            {tool.name}
          </span>
        )}
      </motion.li>
    ))}
  </ul>
);

const tone = (status: Status) =>
  status === "failing"
    ? "border-red-400 bg-[#2a1616] shadow-[0_0_0_4px_rgba(248,113,113,0.15),0_18px_50px_-12px_rgba(248,113,113,0.6)]"
    : status === "active"
      ? "border-primary-orange bg-[#2a2118] shadow-[0_0_0_4px_rgba(250,152,44,0.15),0_18px_50px_-12px_rgba(250,152,44,0.6)]"
      : status === "done"
        ? "border-primary-orange/50 bg-primary-button-bg"
        : "border-primary-grey/40 bg-primary-button-bg";

const NodeTitle: FC<{ node: FlowNode; status: Status }> = ({
  node,
  status,
}) => {
  const Icon = node.icon;
  return (
    <p className="flex items-center justify-center gap-2 text-lg leading-none">
      <Icon
        className={`text-xl transition-colors duration-300 ${
          status === "failing"
            ? "text-red-400"
            : status === "idle"
              ? "text-primary-grey"
              : "text-primary-orange"
        }`}
      />
      {node.label}
    </p>
  );
};

/* ─── Shapes ─────────────────────────────────────────────────── */

/** One flowchart shape. `named` shows tool names (phones, no hover). */
const FlowShape: FC<{ node: FlowNode; status: Status; named?: boolean }> = ({
  node,
  status,
  named = false,
}) => {
  const active = status === "active";
  const base = `border-2 transition-[border-color,background-color,box-shadow] duration-300 ${tone(status)}`;

  if (node.shape === "terminal") {
    return (
      <div
        className={`${base} flex h-14 w-[150px] items-center justify-center rounded-full`}
      >
        <motion.span
          animate={active ? { rotate: [0, -12, 12, -6, 0] } : { rotate: 0 }}
          transition={{ duration: 0.6 }}
        >
          <NodeTitle node={node} status={status} />
        </motion.span>
      </div>
    );
  }

  if (node.shape === "decision") {
    return (
      <div className="relative flex h-[212px] w-[212px] items-center justify-center">
        <div
          className={`${base} absolute h-[150px] w-[150px] rotate-45 rounded-2xl`}
        />
        <div className="relative flex flex-col items-center gap-2">
          <NodeTitle node={node} status={status} />
          <ToolIcons node={node} active={active} named={named} />
          <p
            className={`font-mono text-[0.6rem] tracking-widest uppercase ${
              status === "failing" ? "text-red-400" : "text-primary-grey"
            }`}
          >
            {status === "failing" ? "nope" : "pass?"}
          </p>
        </div>
      </div>
    );
  }

  // Store: a server rack, one drive bay per database.
  if (node.shape === "rack") {
    const tools = toolsOf(node);
    return (
      <div
        className={`${base} flex w-[230px] flex-col gap-1.5 rounded-xl p-2.5`}
      >
        <div className="flex items-center justify-between px-1 pb-1">
          <NodeTitle node={node} status={status} />
          <span className="text-primary-grey font-mono text-[0.6rem] tracking-widest">
            {tools.length}U RACK
          </span>
        </div>
        {tools.map((tool, i) => (
          <div
            key={tool.name}
            className="flex items-center gap-2 rounded-md border-1 border-white/5 bg-black/40 px-2 py-1"
          >
            <img
              src={SkillImage[tool.image]}
              alt=""
              draggable={false}
              className="h-5 w-5"
            />
            <span className="flex-1 text-left text-xs">{tool.name}</span>
            <span className="flex gap-1" aria-hidden>
              <motion.span
                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                animate={
                  active
                    ? { opacity: [1, 0.15, 1, 0.4, 1] }
                    : { opacity: status === "idle" ? 0.3 : 1 }
                }
                transition={
                  active
                    ? { duration: 0.5, repeat: Infinity, delay: i * 0.12 }
                    : { duration: 0.3 }
                }
              />
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  status === "idle" ? "bg-primary-grey/40" : "bg-primary-orange"
                }`}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Live: a tiny browser window that lights up when it ships.
  if (node.shape === "browser") {
    const live = status !== "idle";
    return (
      <div
        className={`${base} w-[200px] overflow-hidden rounded-xl ${
          live
            ? "!border-emerald-400 !bg-[#132620] !shadow-[0_0_0_4px_rgba(52,211,153,0.12),0_18px_50px_-12px_rgba(52,211,153,0.6)]"
            : ""
        }`}
      >
        <div className="flex items-center gap-1.5 border-b-1 border-white/10 bg-black/30 px-2.5 py-1.5">
          <span className="bg-mac-red h-2 w-2 rounded-full" />
          <span className="bg-mac-yellow h-2 w-2 rounded-full" />
          <span className="bg-mac-green h-2 w-2 rounded-full" />
          <span className="text-primary-grey ml-1 flex-1 truncate rounded bg-white/5 px-2 py-0.5 text-left font-mono text-[0.6rem]">
            🔒 your-app.prod
          </span>
        </div>
        <div className="flex flex-col items-center gap-1.5 py-3">
          <motion.span
            animate={live ? { y: [0, -6, 0] } : { y: 0 }}
            transition={live ? { duration: 1.1, repeat: Infinity } : {}}
            className={`text-2xl ${live ? "text-emerald-400" : "text-primary-grey"}`}
          >
            <TbRocket />
          </motion.span>
          {live ? (
            <span className="flex items-center gap-1.5 font-mono text-xs tracking-[0.3em] text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              LIVE
            </span>
          ) : (
            <span className="text-primary-grey font-mono text-[0.65rem]">
              awaiting deploy…
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${base} relative flex w-[230px] flex-col items-center gap-3 rounded-2xl px-3 py-4`}
    >
      <NodeTitle node={node} status={status} />
      <ToolIcons node={node} active={active} named={named} />
    </div>
  );
};

/* ─── Desktop: animated canvas ───────────────────────────────── */

/* A build's itinerary: it fails Test once, goes back to Code along the
   red arrow, rebuilds, and passes on the second try. */
type Stop = {
  node: number;
  dwell: number;
  quip?: string;
  /** This visit to Test fails. */
  fail?: boolean;
  /** Reached along the red fail arrow instead of the main path. */
  viaFail?: boolean;
};

const nodeIndex = (id: string) => NODES.findIndex((n) => n.id === id);
/** Each step holds a while; the packet takes 1s to travel between steps. */
const DWELL = 1.6;
const MOVE = 1;

const ITINERARY: Stop[] = [
  { node: nodeIndex("idea"), dwell: DWELL },
  { node: nodeIndex("start"), dwell: DWELL },
  { node: CODE_INDEX, dwell: DWELL },
  { node: nodeIndex("build"), dwell: DWELL },
  { node: nodeIndex("store"), dwell: DWELL },
  { node: nodeIndex("polish"), dwell: DWELL },
  { node: TEST_INDEX, dwell: 2.6, fail: true, quip: FAIL_QUIP },
  { node: CODE_INDEX, dwell: 2.2, viaFail: true, quip: "Found it. A typo 🤦" },
  { node: nodeIndex("build"), dwell: DWELL, quip: "Compiling… again 🙃" },
  { node: nodeIndex("store"), dwell: DWELL, quip: "Data's still there 😮‍💨" },
  { node: nodeIndex("polish"), dwell: DWELL, quip: "Still 1px off… fine." },
  { node: TEST_INDEX, dwell: 2 },
  { node: nodeIndex("host"), dwell: DWELL },
  { node: LIVE_INDEX, dwell: 3 },
];

/** Test's centre → red arrow → Code's centre. */
const FAIL_ROUTE: Point[] = [
  [360, 350],
  FAIL_POINTS[1],
  FAIL_POINTS[2],
  [640, 110],
];
const FAIL_ROUTE_LEN = lengthOf(FAIL_ROUTE);

type Segment = { start: number; end: number; from: number; to: number };

/** Alternating moves and dwells, timed in seconds. */
const { SEGMENTS, CYCLE } = (() => {
  const segments: Segment[] = [];
  let t = 0;
  ITINERARY.forEach((stop, i) => {
    if (i > 0) {
      segments.push({ start: t, end: t + MOVE, from: i - 1, to: i });
      t += MOVE;
    }
    segments.push({ start: t, end: t + stop.dwell, from: i, to: i });
    t += stop.dwell;
  });
  return { SEGMENTS: segments, CYCLE: t };
})();

const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;

type Frame = {
  x: number;
  y: number;
  /** Distance along MAIN_POINTS, for the orange trail. */
  main: number;
  /** Index into ITINERARY of the stop being shown. */
  stop: number;
  failing: boolean;
};

/** Where the build is `t` seconds into a cycle. */
const frameAt = (t: number): Frame => {
  const seg = SEGMENTS.find((s) => t < s.end) ?? SEGMENTS[SEGMENTS.length - 1];
  const to = ITINERARY[seg.to];
  const toNode = NODES[to.node];
  if (seg.from === seg.to) {
    return {
      x: toNode.x,
      y: toNode.y,
      main: toNode.at,
      stop: seg.to,
      failing: !!to.fail,
    };
  }
  const from = ITINERARY[seg.from];
  const p = easeInOut(Math.min(1, (t - seg.start) / (seg.end - seg.start)));
  // Going back to Code rewinds the trail too.
  const main = NODES[from.node].at + (toNode.at - NODES[from.node].at) * p;
  const arrived = p > 0.8;
  const [x, y] = to.viaFail
    ? pointAt(FAIL_ROUTE, FAIL_ROUTE_LEN * p)
    : pointAt(MAIN_POINTS, main);
  return {
    x,
    y,
    main,
    stop: arrived ? seg.to : seg.from,
    failing: !!to.viaFail && !arrived,
  };
};

const FlowCanvas = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const inView = useInView(frameRef, { amount: 0.35 });
  const reduce = useReducedMotion();

  const time = useMotionValue(0);
  const [stop, setStop] = useState(0);
  const [failing, setFailing] = useState(false);
  const tourStep = useTourStep();
  const lastT = useRef(0);

  const activeIndex = ITINERARY[stop].node;
  const quip = ITINERARY[stop].quip ?? NODES[activeIndex].quip;

  // Fit the fixed canvas to the available width.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale(Math.min(1.15, entry.contentRect.width / CANVAS.w)),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // Run the itinerary forever; paused only while off screen.
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  useEffect(() => {
    if (reduce) {
      time.set(CYCLE - 0.01);
      return;
    }
    const controls = animate(time, CYCLE, {
      duration: CYCLE,
      ease: "linear",
      repeat: Infinity,
    });
    controls.pause();
    controlsRef.current = controls;
    return () => controls.stop();
  }, [reduce, time]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (inView || tourStep === "skill") controls.play();
    else controls.pause();
  }, [inView, tourStep]);

  // Guided tour: replay one whole build from the Idea, then move on.
  useEffect(() => {
    if (tourStep !== "skill") return;
    if (reduce) {
      const timer = window.setTimeout(() => tour.next("skill"), 2500);
      return () => window.clearTimeout(timer);
    }
    controlsRef.current?.stop();
    time.jump(0);
    lastT.current = 0;
    controlsRef.current = animate(time, CYCLE, {
      duration: CYCLE,
      ease: "linear",
      repeat: Infinity,
    });
  }, [tourStep, reduce, time]);

  useMotionValueEvent(time, "change", (t) => {
    // A full loop finished during the tour: on to the next stop.
    if (t < lastT.current - 1 && tour.get() === "skill") tour.next("skill");
    lastT.current = t;
    const frame = frameAt(t);
    setStop(frame.stop);
    setFailing(frame.failing);
  });

  const packetX = useTransform(time, (t) => frameAt(t).x);
  const packetY = useTransform(time, (t) => frameAt(t).y);
  const filled = useTransform(time, (t) => frameAt(t).main / TOTAL);

  const statusOf = (i: number): Status => {
    if (failing && i === TEST_INDEX) return "failing";
    return i < activeIndex ? "done" : i === activeIndex ? "active" : "idle";
  };

  return (
    <div
      ref={frameRef}
      className="relative mx-auto w-full"
      style={{ height: CANVAS.h * scale, maxWidth: CANVAS.w * 1.15 }}
    >
      <div
        className="absolute top-0 left-1/2 origin-top"
        style={{
          width: CANVAS.w,
          height: CANVAS.h,
          transform: `translateX(-50%) scale(${scale})`,
        }}
      >
        <svg
          viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="#fa982c" />
            </marker>
            <marker
              id="flow-arrow-fail"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="#f87171" />
            </marker>
          </defs>

          {/* Faint track the packet fills as it goes. */}
          <path
            d={MAIN_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <motion.path
            d={MAIN_PATH}
            fill="none"
            stroke="rgba(250,152,44,0.35)"
            strokeWidth="10"
            strokeLinejoin="round"
            style={{ pathLength: filled }}
          />

          {/* Arrows fade in one by one, then keep marching. */}
          {EDGES.map((d, i) => (
            <motion.path
              key={d}
              d={d}
              fill="none"
              stroke="#fa982c"
              strokeWidth="2"
              markerEnd="url(#flow-arrow)"
              className="flow-dash"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.12 }}
            />
          ))}

          <motion.path
            d={toPath(FAIL_POINTS)}
            fill="none"
            stroke="#f87171"
            strokeWidth={failing ? 3 : 2}
            markerEnd="url(#flow-arrow-fail)"
            className="flow-dash"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            animate={{ strokeOpacity: failing ? 1 : 0.55 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: failing ? 0 : 1.4 }}
          />
          <text
            x="500"
            y="198"
            fill="#f87171"
            fontSize="13"
            fontFamily="monospace"
          >
            fail → fix
          </text>
          <text
            x="372"
            y="505"
            fill="#34d399"
            fontSize="13"
            fontFamily="monospace"
          >
            pass
          </text>
        </svg>

        {/* The build packet (drawn under the nodes so it "enters" them).
            On the way back to Code it's carrying a bug. */}
        <motion.div
          aria-hidden
          style={{ x: packetX, y: packetY }}
          className={`absolute top-0 left-0 ${failing ? "z-20" : ""}`}
        >
          {failing ? (
            <span className="-mt-4 -ml-4 flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-base shadow-[0_0_24px_6px_rgba(248,113,113,0.6)]">
              🐛
            </span>
          ) : (
            <span className="bg-primary-orange text-secondary-background -mt-4 -ml-4 flex h-8 w-8 items-center justify-center rounded-lg text-lg shadow-[0_0_24px_6px_rgba(250,152,44,0.55)]">
              <TbPackage />
            </span>
          )}
        </motion.div>

        {NODES.map((node, i) => {
          const status = statusOf(i);
          const speaking = i === activeIndex && !reduce;
          return (
            <motion.div
              key={node.id}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 ${
                speaking ? "z-20" : "z-10"
              }`}
              style={{ left: node.x, top: node.y }}
              initial={{ opacity: 0, scale: 0.7 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 18,
                delay: i * 0.08,
              }}
            >
              <motion.div
                animate={
                  status === "failing" && i === TEST_INDEX
                    ? { rotate: [0, -5, 5, -4, 4, -2, 0], scale: 1.04 }
                    : { rotate: 0, scale: status === "active" ? 1.06 : 1 }
                }
                transition={
                  status === "failing"
                    ? { duration: 0.6, delay: 0.2 }
                    : { type: "spring", stiffness: 300, damping: 20 }
                }
              >
                <FlowShape node={node} status={status} />
              </motion.div>

              <AnimatePresence>
                {speaking && (
                  <SpeechBubble
                    key={`stop-${stop}`}
                    text={quip}
                    danger={ITINERARY[stop].fail}
                  />
                )}
              </AnimatePresence>

              {i === LIVE_INDEX && activeIndex === LIVE_INDEX && !reduce && (
                <Confetti />
              )}

              {/* Hover: name the tools. */}
              {toolsOf(node).length > 0 && node.shape !== "rack" && (
                <div className="border-primary-grey/40 bg-secondary-background/95 pointer-events-none absolute top-full left-1/2 z-30 mt-3 w-max max-w-[260px] -translate-x-1/2 translate-y-1 rounded-xl border-1 px-3 py-2 text-center text-xs opacity-0 shadow-xl backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  {toolsOf(node)
                    .map((tool) => tool.name)
                    .join(" · ")}
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Legend / run log in the empty corner. */}
        <div className="border-primary-grey/30 bg-primary-button-bg/40 absolute right-6 bottom-6 flex w-[300px] flex-col gap-2 rounded-2xl border-1 p-4 font-mono text-xs backdrop-blur-sm">
          <p className="text-primary-grey tracking-[0.25em] uppercase">
            Pipeline
          </p>
          <p className="flex items-center gap-2">
            <span className="bg-primary-orange h-0.5 w-6" /> flow
          </p>
          <p className="flex items-center gap-2">
            <span className="h-0.5 w-6 bg-red-400/70" /> fix loop
          </p>
          <p className="flex items-center gap-2">
            <span className="bg-primary-orange h-3 w-3 rounded-sm" /> build
            packet
            <span className="ml-3">🐛</span> bug
          </p>
          <p className="border-primary-grey/30 mt-1 border-t-1 pt-2">
            <span className="text-primary-grey">now:</span>{" "}
            <span className={failing ? "text-red-400" : "text-primary-orange"}>
              {failing ? "Fixing a bug" : NODES[activeIndex].label}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ─── Phones: vertical flowchart ─────────────────────────────── */

const Connector: FC<{ label?: string }> = ({ label }) => (
  <div className="relative flex h-14 justify-center" aria-hidden>
    <svg viewBox="0 0 10 56" className="h-14 w-3 overflow-visible">
      <path
        d="M5,0 V48"
        stroke="#fa982c"
        strokeWidth="2"
        className="flow-dash"
        markerEnd="url(#flow-arrow-sm)"
      />
      <defs>
        <marker
          id="flow-arrow-sm"
          viewBox="0 0 10 10"
          refX="5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="#fa982c" />
        </marker>
      </defs>
    </svg>
    {label && (
      <span className="absolute top-1/2 left-1/2 ml-4 -translate-y-1/2 font-mono text-xs text-emerald-400">
        {label}
      </span>
    )}
  </div>
);

const FlowStack = () => {
  const [reached, setReached] = useState(-1);
  return (
    <div className="flex flex-col items-center pt-10">
      {NODES.map((node, i) => (
        <div key={node.id} className="flex flex-col items-center">
          {i > 0 && (
            <Connector label={node.id === "host" ? "pass" : undefined} />
          )}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            onViewportEnter={() => setReached((r) => Math.max(r, i))}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            className="relative"
          >
            <FlowShape
              node={node}
              named
              status={i < reached ? "done" : i === reached ? "active" : "idle"}
            />
            <AnimatePresence>
              {i === reached && <SpeechBubble key={node.id} text={node.quip} />}
            </AnimatePresence>
            {i === LIVE_INDEX && reached === LIVE_INDEX && <Confetti />}
            {node.id === "test" && (
              <span className="absolute top-1/2 left-full ml-1 w-16 -translate-y-1/2 font-mono text-[0.65rem] leading-tight text-red-400">
                fail ↺
                <br />
                back to Code
              </span>
            )}
          </motion.div>
        </div>
      ))}
    </div>
  );
};

const Skill = () => {
  const wide = useMediaQuery("(min-width: 1024px)");
  return (
    <div className="flex w-full flex-col gap-6 px-4 py-6 sm:px-8 lg:px-12 lg:py-8 2xl:px-20">
      <SectionHeader
        index="01 · Skills"
        title="Skills"
        subtitle="How I take an idea from empty folder to live."
      />
      {wide ? <FlowCanvas /> : <FlowStack />}
    </div>
  );
};

export default Skill;
