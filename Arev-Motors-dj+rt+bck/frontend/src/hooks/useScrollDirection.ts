import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether the page is currently being scrolled up or down, with a
 * small threshold so it doesn't flip on every pixel of scroll jitter.
 * Used to hide the header on scroll down and reveal it on scroll up,
 * a standard premium site navigation behavior that gives photography
 * and hero content more room without removing navigation entirely.
 */
export function useScrollDirection(threshold = 8) {
  const [direction, setDirection] = useState<"up" | "down">("up");
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    function handleScroll() {
      const currentY = window.scrollY;
      const delta = currentY - lastY.current;

      if (Math.abs(delta) < threshold) return;

      setDirection(delta > 0 && currentY > 80 ? "down" : "up");
      lastY.current = currentY;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return direction;
}
