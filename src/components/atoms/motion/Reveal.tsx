import { motion, type HTMLMotionProps } from "motion/react";
import type { FC } from "react";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Direction the element travels in from. */
  from?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
};

const offset = (from: RevealProps["from"], d: number) => {
  switch (from) {
    case "down":
      return { y: -d };
    case "left":
      return { x: -d };
    case "right":
      return { x: d };
    case "none":
      return {};
    default:
      return { y: d };
  }
};

/** Fades and slides its children in once they scroll into view. */
const Reveal: FC<RevealProps> = ({
  delay = 0,
  from = "up",
  distance = 32,
  children,
  ...rest
}) => (
  <motion.div
    initial={{ opacity: 0, filter: "blur(6px)", ...offset(from, distance) }}
    whileInView={{ opacity: 1, filter: "blur(0px)", x: 0, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    {...rest}
  >
    {children}
  </motion.div>
);

export default Reveal;
