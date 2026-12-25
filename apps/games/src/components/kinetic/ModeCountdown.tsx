import { useEffect, useState } from 'preact/hooks';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';
import { secondsLeft } from '../../kinetic/mode-view-model.ts';
import { fill } from '../../kinetic/i18n/define.ts';

// Counts down on the server clock. It is not a live region, or a screen reader would read every second.
export function ModeCountdown({ view, text }: { view: ModeView; text: ModeText }) {
  const [, tick] = useState(0);
  const left = secondsLeft(view);
  const running = left !== undefined && left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return left === undefined ? null : <p>{fill(text.timeLeft, { n: left })}</p>;
}
