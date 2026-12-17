import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Kind } from '../shared/machine.ts';
import { EXAMPLE_CYCLE_TICKS, EXAMPLE_STEP_MS, EXAMPLE_TICKS, partExampleLoop } from './part-example-loop.ts';
import { useExamplePhysics } from './use-example-physics.ts';

const motion = () => (typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined);

export function usePartExample(kind: Kind) {
  const loop = useMemo(() => partExampleLoop(kind), [kind]);
  const [frame, setFrame] = useState(() => loop.at(0));
  const ready = useExamplePhysics();
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => motion()?.matches ?? false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const element = useRef<SVGSVGElement>(null);
  const cursor = useRef(0);
  useEffect(() => {
    const preference = motion();
    const change = () => setReduced(preference?.matches ?? false);
    preference?.addEventListener?.('change', change);
    return () => preference?.removeEventListener?.('change', change);
  }, []);
  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(([entry]) => {
            setVisible(entry?.isIntersecting ?? false);
          });
    if (element.current) observer?.observe(element.current);
    return () => {
      document.removeEventListener('visibilitychange', update);
      observer?.disconnect();
    };
  }, []);
  useEffect(() => {
    cursor.current = 0;
    setFrame(loop.at(reduced ? EXAMPLE_TICKS : 0));
  }, [loop, reduced, ready]);
  useEffect(() => {
    if (!ready || paused || reduced || !visible || !pageVisible || typeof requestAnimationFrame !== 'function') return;
    let handle = 0,
      previous: number | undefined,
      elapsed = 0;
    const advance = (now: number) => {
      if (previous !== undefined) elapsed += Math.min(now - previous, 100);
      previous = now;
      const ticks = Math.floor(elapsed / EXAMPLE_STEP_MS);
      if (ticks > 0) {
        elapsed -= ticks * EXAMPLE_STEP_MS;
        cursor.current = (cursor.current + ticks) % EXAMPLE_CYCLE_TICKS;
        setFrame(loop.at(cursor.current));
      }
      handle = requestAnimationFrame(advance);
    };
    handle = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(handle);
  }, [loop, ready, paused, reduced, visible, pageVisible]);
  const replay = () => {
    cursor.current = 0;
    setFrame(loop.at(0));
    setPaused(false);
  };
  return { element, frame, viewBox: loop.viewBox, paused, reduced, toggle: () => setPaused((value) => !value), replay };
}
