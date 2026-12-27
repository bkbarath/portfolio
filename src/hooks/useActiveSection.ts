import { useCallback, useEffect, useRef, useState } from "react";
import { MenuList } from "../lib/data/common.data";

const SECTION_IDS = MenuList.map((item) => item.path.replace("#", ""));

/** Fraction of the viewport height used as the "reading line". */
const ACTIVATION_LINE = 0.4;

/** Quiet time after the last scroll event that counts as "scrolling ended". */
const SCROLL_IDLE_MS = 120;

const getCurrentSection = (): string => {
  const scrolledToBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  if (scrolledToBottom) return SECTION_IDS[SECTION_IDS.length - 1];

  const line = window.innerHeight * ACTIVATION_LINE;
  let current = SECTION_IDS[0];
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current;
};

/**
 * Scroll-spy: the active section is the last one whose top has crossed the
 * reading line.
 *
 * `navigateTo` smooth-scrolls to a section and pins the active section to the
 * target until the scroll settles, so the indicator moves once, straight to
 * the target, instead of stepping through every section it passes.
 */
const useActiveSection = () => {
  const [activeSection, setActiveSection] = useState<string>(SECTION_IDS[0]);
  const lockedTarget = useRef<string | null>(null);
  const idleTimer = useRef<number>(0);

  useEffect(() => {
    let frame = 0;

    const release = () => {
      lockedTarget.current = null;
      setActiveSection(getCurrentSection());
    };

    const onScroll = () => {
      if (lockedTarget.current) {
        // Programmatic scroll in progress: wait for it to settle.
        window.clearTimeout(idleTimer.current);
        idleTimer.current = window.setTimeout(release, SCROLL_IDLE_MS);
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setActiveSection(getCurrentSection()),
      );
    };

    const onUserScrollIntent = () => {
      // The user grabbed the wheel / touched the screen: stop pinning.
      if (lockedTarget.current) release();
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", onUserScrollIntent, { passive: true });
    window.addEventListener("touchstart", onUserScrollIntent, {
      passive: true,
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idleTimer.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", onUserScrollIntent);
      window.removeEventListener("touchstart", onUserScrollIntent);
    };
  }, []);

  const navigateTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    lockedTarget.current = id;
    setActiveSection(id);
    history.replaceState(null, "", `#${id}`);
    el.scrollIntoView({ behavior: "smooth", block: "start" });

    // Release even if no scroll happens (already at the target).
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      lockedTarget.current = null;
      setActiveSection(getCurrentSection());
    }, 1000);
  }, []);

  return { activeSection, navigateTo };
};

export default useActiveSection;
