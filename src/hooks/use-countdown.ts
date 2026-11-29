"use client";

import { useEffect, useState } from "react";

/**
 * Segundos que faltan para `targetMs` (epoch en ms), actualizados cada segundo.
 * Devuelve 0 cuando no hay objetivo o ya pasó.
 */
export function useCountdown(targetMs: number | null): number {
  const compute = () => (targetMs ? Math.max(0, Math.ceil((targetMs - Date.now()) / 1000)) : 0);
  const [remaining, setRemaining] = useState(compute);

  useEffect(() => {
    const tick = () =>
      setRemaining(targetMs ? Math.max(0, Math.ceil((targetMs - Date.now()) / 1000)) : 0);
    tick();
    if (!targetMs) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  return remaining;
}

/** "mm:ss" */
export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
