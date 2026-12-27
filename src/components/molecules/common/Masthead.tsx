import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { TamilNadu } from "../../../assets/images";
import { PROFILE } from "../../../lib/data/profile.data";
import { HireMeButton } from "../../atoms";

const ease = [0.22, 1, 0.36, 1] as const;

/** Name pinned top-left on every screen; Hire Me top-right of the hero
    only (it scrolls away with it). No bar. */
const Masthead = () => {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  return (
    <>
      <motion.a
        href="#hero"
        aria-label="Back to top"
        initial={{ x: 60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease }}
        // Offsets = section padding minus this pill's own padding, so the
        // name lines up with the hero text.
        className={`group fixed top-3 left-2 z-[9998] flex items-center gap-3 rounded-2xl border-1 px-2 py-1.5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 sm:top-4 sm:left-6 lg:left-10 2xl:left-18 ${
          scrolled
            ? "border-primary-grey/30 bg-secondary-background/60 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl"
            : "border-transparent"
        }`}
      >
        <motion.img
          src={TamilNadu}
          alt=""
          whileHover={{ rotate: -12, scale: 1.08 }}
          className="h-9 rounded-full max-[359px]:hidden sm:h-10"
        />
        <span className="leading-tight">
          <span className="block font-[tamil] text-sm" aria-hidden>
            TWj
          </span>
          <span className="group-hover:text-primary-orange block text-sm whitespace-nowrap transition-colors sm:text-base">
            {PROFILE.name}
          </span>
        </span>
      </motion.a>

      <motion.div
        initial={{ x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease }}
        className="absolute top-4 right-4 z-40 sm:top-5 sm:right-8 lg:right-20 2xl:right-28"
      >
        <HireMeButton />
      </motion.div>
    </>
  );
};

export default Masthead;
