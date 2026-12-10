import { useEffect, useRef, useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import { worksWith } from '../../kinetic/part-works-with.ts';
import { genreGoalCopy } from '../../kinetic/genre-goal-copy.ts';
import { PartExample } from './PartExample.tsx';

/** The G14 card section: which parts this one meets in missions, and a short live example. */
export function PartWorksWith({ kind }: { kind: Kind }) {
  const t = genreGoalCopy();
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  // Pairings and the example run only while the enclosing About disclosure is open.
  useEffect(() => {
    const details = ref.current?.closest('details');
    if (!details) return;
    const sync = () => setOpen(details.open);
    sync();
    details.addEventListener('toggle', sync);
    return () => details.removeEventListener('toggle', sync);
  }, []);
  if (!open) return <section ref={ref} hidden />;
  const kinds = worksWith(kind);
  return (
    <section ref={ref} aria-labelledby={'part-works-' + kind}>
      <h4 id={'part-works-' + kind}>{t.worksWith}</h4>
      {kinds.length ? (
        <ul>
          {kinds.map((other) => (
            <li key={other}>{partName(other)}</li>
          ))}
        </ul>
      ) : (
        <p>{t.noPairs}</p>
      )}
      <PartExample kind={kind} />
    </section>
  );
}
