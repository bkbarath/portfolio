import { motion } from "motion/react";
import type { FC } from "react";

type SpeechBubbleProps = {
  text: string;
  /** Red "something went wrong" bubble. */
  danger?: boolean;
  /** Positioning classes; defaults to centred above the parent. */
  className?: string;
  /** Where the little tail sits along the bottom edge. */
  tail?: "left" | "center" | "right";
};

const TAIL = {
  left: "left-6",
  center: "left-1/2 -translate-x-1/2",
  right: "right-6",
};

/** Comic-style speech bubble that pops in. Wrap in AnimatePresence and
    give it a key per message so each new line pops. */
const SpeechBubble: FC<SpeechBubbleProps> = ({
  text,
  danger = false,
  className = "bottom-full left-1/2 mb-3 -translate-x-1/2",
  tail = "center",
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10, scale: 0.7 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -8, scale: 0.85 }}
    transition={{ type: "spring", stiffness: 380, damping: 22 }}
    className={`pointer-events-none absolute z-30 origin-bottom ${className}`}
    role="status"
  >
    <div
      className={`relative rounded-xl px-3 py-1.5 text-sm font-medium whitespace-nowrap shadow-[0_10px_30px_-8px_rgba(0,0,0,0.8)] ${
        danger
          ? "bg-red-400 text-[#2a0d0d]"
          : "bg-primary-font text-secondary-background"
      }`}
    >
      {text}
      <span
        className={`absolute top-full border-x-[7px] border-t-[8px] border-x-transparent ${TAIL[tail]} ${
          danger ? "border-t-red-400" : "border-t-primary-font"
        }`}
      />
    </div>
  </motion.div>
);

export default SpeechBubble;
