"use client";

import { useEffect, useRef, useState } from "react";

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Smoothly animates a number toward `target`. On first mount it counts up
 * from zero; afterwards it eases from the previous value to the new one, so
 * a changing stat visibly "moves" rather than snapping.
 */
export function useCountUp(target: number, duration = 1000): number {
  const [value, setValue] = useState(reducedMotion() ? target : 0);
  const fromRef = useRef(0);
  const mountedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = mountedRef.current ? fromRef.current : 0;
    mountedRef.current = true;

    if (reducedMotion()) {
      setValue(target);
      fromRef.current = target;
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutExpo — fast out of the gate, gently settling. Feels deliberate.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = from + (target - from) * eased;
      setValue(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return value;
}
