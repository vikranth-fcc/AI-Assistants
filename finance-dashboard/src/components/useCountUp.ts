import { useEffect, useRef, useState } from 'react';
import { REDUCED_MOTION_QUERY, useMediaQuery } from '@/theme/media';

export const COUNT_UP_MS = 700;

/**
 * A number that counts up to `target`, easing out. It shows `target` at once when the device asks
 * for reduced motion. Only for display: the exact figure is always the one passed in.
 */
export function useCountUp(target: number, duration = COUNT_UP_MS): number {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (reduced || typeof requestAnimationFrame !== 'function') return;
    const origin = from.current;
    let start: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      const value =
        progress === 1 ? target : origin + (target - origin) * (1 - (1 - progress) ** 3);
      from.current = value;
      setShown(value);
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target, duration, reduced]);

  return reduced ? target : shown;
}
