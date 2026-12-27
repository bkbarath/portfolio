import { motion } from "motion/react";
import type { FC } from "react";

type SectionHeaderProps = {
  index: string;
  title: string;
  subtitle: string;
};

/** Numbered section title whose letters rise in one after another. */
const SectionHeader: FC<SectionHeaderProps> = ({ index, title, subtitle }) => (
  <div className="flex flex-col items-center gap-3 px-5 text-center">
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="text-primary-grey flex items-center gap-3 text-sm tracking-[0.3em] uppercase"
    >
      <span className="bg-primary-orange/60 h-px w-8" />
      {index}
      <span className="bg-primary-orange/60 h-px w-8" />
    </motion.p>

    {/* The heading itself triggers the reveal: its letters start clipped
        out of view, so they could never trigger it on their own. */}
    <motion.h2
      aria-label={title}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.04, delayChildren: 0.1 }}
      className="text-primary-orange flex overflow-hidden pb-1 text-4xl sm:text-5xl"
    >
      {title.split("").map((char, i) => (
        <motion.span
          key={i}
          aria-hidden
          variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block whitespace-pre"
        >
          {char}
        </motion.span>
      ))}
    </motion.h2>

    <motion.p
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="text-primary-font/80 max-w-xl text-sm sm:text-base"
    >
      {subtitle}
    </motion.p>
  </div>
);

export default SectionHeader;
