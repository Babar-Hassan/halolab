import { useLayoutEffect } from "react";

// These pages mount asynchronously, after the browser's initial scroll or fragment restoration.
export function usePagePosition() {
  useLayoutEffect(() => {
    let mounted = true;
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const saved = window.history.state?.pageScrollY;
    if ((navigation?.type === "back_forward" || navigation?.type === "reload") && typeof saved === "number") {
      window.scrollTo({ top: saved, behavior: "instant" });
    } else if (window.location.hash) {
      const hash = window.location.hash;
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (target && document.fonts.status === "loading") {
        // A font swap can move a section far down a long document. Realign unless the reader moved on.
        const initialY = window.scrollY;
        void document.fonts.ready.then(() => {
          if (mounted && window.location.hash === hash && Math.abs(window.scrollY - initialY) < 1) {
            target.scrollIntoView();
          }
        });
      }
    }

    const remember = () => {
      window.history.replaceState({ ...window.history.state, pageScrollY: window.scrollY }, "");
    };
    window.addEventListener("pagehide", remember);
    return () => {
      mounted = false;
      window.removeEventListener("pagehide", remember);
    };
  }, []);
}
