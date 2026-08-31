import { useEffect, useState } from "react";

/**
 * True once the page has been scrolled past a small threshold. Used to
 * let the header start transparent over the top of the page and pick
 * up a solid background only once there is actual content scrolling
 * beneath it, rather than always rendering as an opaque bar.
 */
export function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > threshold);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return scrolled;
}
