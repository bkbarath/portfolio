import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState, type FC } from "react";

/** Counts from 0 to `to` the first time it scrolls into view. */
const CountUp: FC<{ to: number; suffix?: string; className?: string }> = ({
  to,
  suffix = "",
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);

  return (
    <span ref={ref} className={className}>
      {value}
      {suffix}
    </span>
  );
};

export default CountUp;
