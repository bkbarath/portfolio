import { motion } from "motion/react";
import { PROFILE, SOCIALS } from "../../../lib/data/profile.data";
import { Magnetic } from "../../atoms";

const Footer = () => (
  <footer className="border-primary-grey/20 relative border-t-1 px-4 pt-10 pb-28 sm:px-8 lg:pr-20 lg:pb-10 lg:pl-12 2xl:pr-28 2xl:pl-20">
    <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
      <div className="text-primary-grey text-center text-sm sm:text-left">
        <p>
          Designed & built by{" "}
          <span className="text-primary-orange">{PROFILE.name}</span> ·{" "}
          {new Date().getFullYear()}
        </p>
        <p className="text-primary-grey/70 mt-1 font-mono text-xs">
          Fuelled by ☕ and too many console.log()s
        </p>
      </div>
      <div className="flex items-center gap-3">
        {SOCIALS.map((social) => (
          <Magnetic key={social.label} strength={0.4}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="border-primary-grey/40 hover:border-primary-orange flex h-9 w-9 items-center justify-center rounded-lg border-1 p-1.5 transition-colors"
            >
              <img src={social.icon} alt="" />
            </a>
          </Magnetic>
        ))}
        <motion.a
          href="#hero"
          aria-label="Back to top"
          title="Beam me up 🚀"
          whileHover={{ y: -6, rotate: [0, -8, 8, -4, 0] }}
          whileTap={{ y: -40, opacity: 0 }}
          className="bg-primary-orange ml-2 flex h-9 w-9 items-center justify-center rounded-lg text-lg"
        >
          <span className="-rotate-45">🚀</span>
        </motion.a>
      </div>
    </div>
  </footer>
);

export default Footer;
