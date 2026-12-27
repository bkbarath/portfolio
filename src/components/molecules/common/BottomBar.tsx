import { motion } from "motion/react";
import IconComponent from "../../../assets/icons/IconComponent";
import useActiveSection from "../../../hooks/useActiveSection";
import useMediaQuery from "../../../hooks/useMediaQuery";
import { MenuList } from "../../../lib/data/common.data";
import { DownloadCV } from "../../atoms";
import Tooltip from "../../atoms/common/Tooltip";

const HERO_ID = MenuList[0].path.replace("#", "");

const spring = { type: "spring", stiffness: 260, damping: 26 } as const;

const glass =
  "shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-lg backdrop-brightness-50";

/** Section nav: a bottom bar on phones/tablets, a right-side rail on
    desktop. Hidden on the hero. */
const BottomBar = () => {
  const { activeSection, navigateTo } = useActiveSection();
  const visible = activeSection !== HERO_ID;
  const rail = useMediaQuery("(min-width: 1024px)");

  // Slide off the nearest screen edge when hidden.
  const shown = rail
    ? { x: visible ? 0 : 120, y: "-50%" }
    : { y: visible ? 0 : 140, x: "-50%" };
  // The CV button tucks in towards the nav.
  const tuck = (sign: 1 | -1) =>
    rail
      ? { y: visible ? 0 : 40 * sign, opacity: visible ? 1 : 0 }
      : { x: visible ? 0 : 40 * sign, opacity: visible ? 1 : 0 };

  return (
    <motion.div
      // Re-mount on layout switch so the centring transform starts clean.
      key={rail ? "rail" : "bar"}
      initial={false}
      animate={{ ...shown, opacity: visible ? 1 : 0 }}
      transition={spring}
      style={{
        ...(rail ? { y: "-50%" } : { x: "-50%" }),
        pointerEvents: visible ? "auto" : "none",
      }}
      aria-hidden={!visible}
      className={`fixed z-9999 flex items-center gap-3 ${
        rail ? "top-1/2 right-4 flex-col 2xl:right-6" : "bottom-3 left-1/2"
      }`}
    >
      {/* Download CV — outside the nav, before it */}
      <motion.div
        animate={tuck(1)}
        transition={{ ...spring, delay: visible ? 0.1 : 0 }}
        className={`rounded-xl max-[400px]:hidden ${glass}`}
      >
        <Tooltip text="Download CV" side={rail ? "left" : "top"}>
          <DownloadCV iconOnly={true} />
        </Tooltip>
      </motion.div>

      <nav
        aria-label="Section navigation"
        className={`relative rounded-2xl border-1 p-2 sm:p-3 lg:p-2 ${glass}`}
      >
        <ul className={`flex gap-3 ${rail ? "flex-col" : ""}`}>
          {MenuList.map((item) => {
            const id = item.path.replace("#", "");
            const isActive = activeSection === id;

            return (
              <li key={id} className="group relative">
                <a
                  href={item.path}
                  aria-label={item.label}
                  aria-current={isActive ? "true" : undefined}
                  tabIndex={visible ? undefined : -1}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(id);
                  }}
                  className={`relative isolate flex rounded-lg p-1 transition-colors duration-300 ${
                    isActive ? "text-white" : "hover:text-primary-orange"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="bottom-bar-indicator"
                      className="bg-primary-orange absolute inset-0 -z-10 rounded-lg"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                  <motion.span
                    className="flex"
                    whileHover={rail ? { x: -3 } : { y: -3 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <IconComponent
                      iconName={item.icon}
                      className="text-2xl sm:text-3xl lg:text-[1.75rem]"
                    />
                  </motion.span>
                </a>
                <p
                  className={`bg-secondary-background pointer-events-none absolute rounded-lg border-1 px-2 text-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100 ${
                    rail
                      ? "top-1/2 right-full mr-4 translate-x-3 -translate-y-1/2 group-hover:translate-x-0"
                      : "-top-11 left-1/2 -translate-x-1/2 translate-y-3 group-hover:-translate-y-1"
                  }`}
                >
                  {item.label}
                </p>
              </li>
            );
          })}
        </ul>
      </nav>
    </motion.div>
  );
};

export default BottomBar;
