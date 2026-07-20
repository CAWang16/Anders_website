import { useEffect, useRef, useState } from "react";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function useStoryScroll(containerRef, reducedMotion = false) {
  const [progress, setProgress] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const update = () => {
      frame.current = 0;
      const node = containerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const travel = Math.max(1, node.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / travel);
      const next = reducedMotion ? Math.round(raw * 7) / 7 : raw;
      setProgress((current) => (Math.abs(current - next) > 0.0002 ? next : current));
    };

    const requestUpdate = () => {
      if (!frame.current) frame.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame.current) window.cancelAnimationFrame(frame.current);
    };
  }, [containerRef, reducedMotion]);

  return progress;
}
