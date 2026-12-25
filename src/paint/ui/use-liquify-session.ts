import { useLayoutEffect, useRef, useState } from 'react';
import { afterPaint } from './after-paint';
import { mountLiquifySession, type LiquifyPreviewSession } from './liquify-session-mount';

type Mounted = ReturnType<typeof mountLiquifySession>;

/** Mount the raster session in the viewport element and redraw the controls when it changes. */
export function useLiquifySession(session: LiquifyPreviewSession, close: () => void) {
  // The dialog attaches its content after the first effects, so wait for the element itself.
  const [host, viewport] = useState<HTMLDivElement | null>(null);
  const closing = useRef(close);
  closing.current = close;
  const [mounted, setMounted] = useState<Mounted>();
  const [applying, setApplying] = useState(false);
  const [, redraw] = useState(0);

  // The settings take a part of the photo's room, so they mount before the first paint.
  useLayoutEffect(() => {
    if (!host) return;
    const next = mountLiquifySession(host, session, () => {
      const { phase, busy, error } = next.commands.state;
      if (phase === 'closed' && !busy && !error) closing.current();
      else redraw((count) => count + 1);
    });
    setMounted(next);
    return () => next.commands.dispose();
  }, [host, session]);

  async function apply() {
    if (!mounted || applying) return;
    setApplying(true);
    await afterPaint();
    await mounted.commands.apply();
    setApplying(false);
  }
  const state = mounted?.commands.state;
  return {
    viewport,
    mounted,
    state,
    busy: applying || !!state?.busy,
    painting: !!mounted?.keyboardStroke,
    apply: () => void apply(),
  };
}
