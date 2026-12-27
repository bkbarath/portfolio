import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";
import { useState } from "react";

/** Thin page-progress line pinned to the very top of the screen. */
const ScrollProgress = () => {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    restDelta: 0.001,
  });
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: progress }}
      className={`bg-primary-orange pointer-events-none fixed inset-x-0 top-0 z-[10000] h-[3px] origin-left shadow-[0_0_12px_rgba(250,152,44,0.8)] transition-opacity duration-500 ${
        scrolled ? "opacity-100" : "opacity-0"
      }`}
    />
  );
};

export default ScrollProgress;
