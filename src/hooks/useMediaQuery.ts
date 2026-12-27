import { useSyncExternalStore } from "react";

/** Live result of a CSS media query, e.g. "(min-width: 1024px)". */
const useMediaQuery = (query: string): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

export default useMediaQuery;
