import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { useEffect } from "react";

/**
 * Fixed ambient background: a faint dot grid, two slowly drifting glows,
 * and (on mouse devices) a soft spotlight that follows the cursor.
 */
const Backdrop = () => {
  const x = useSpring(useMotionValue(-1000), { stiffness: 120, damping: 25 });
  const y = useSpring(useMotionValue(-1000), { stiffness: 120, damping: 25 });
  const spotlight = useMotionTemplate`radial-gradient(500px circle at ${x}px ${y}px, rgba(250,152,44,0.07), transparent 70%)`;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)] bg-[size:28px_28px]" />
      <motion.div
        animate={{ x: ["-10%", "10%", "-10%"], y: ["0%", "15%", "0%"] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="bg-primary-orange/10 absolute -top-40 -left-40 h-[32rem] w-[32rem] rounded-full blur-[120px]"
      />
      <motion.div
        animate={{ x: ["10%", "-10%", "10%"], y: ["0%", "-15%", "0%"] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="bg-primary-red/10 absolute -right-40 -bottom-40 h-[28rem] w-[28rem] rounded-full blur-[120px]"
      />
      <motion.div
        style={{ background: spotlight }}
        className="absolute inset-0"
      />
    </div>
  );
};

export default Backdrop;
