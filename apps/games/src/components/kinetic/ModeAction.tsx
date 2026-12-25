import { useEffect, useState } from 'preact/hooks';
import type { ModeCommand } from '../../shared/machine-mode-command.ts';
import type { ModeText } from '../../kinetic/mode-copy.ts';
import type { ModeView } from '../../kinetic/mode-client.ts';
import { fill } from '../../kinetic/i18n/define.ts';

export type HudProps = { view: ModeView; text: ModeText; onCommand: (cmd: ModeCommand) => void };

export const action = (label: string, onClick: () => void) => (
  <button key={label} type="button" onClick={onClick}>
    {label}
  </button>
);

/** Counts down on the server clock. A timer role stays quiet in a screen reader. */
export function TimeLeft({ deadline, view, text }: Pick<HudProps, 'view' | 'text'> & { deadline?: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === undefined) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  if (deadline === undefined) return null;
  const left = Math.max(0, Math.ceil((deadline + view.skew - now) / 1000));
  return <p role="timer">{fill(text.timeLeft, { n: left })}</p>;
}
