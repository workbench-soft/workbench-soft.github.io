import type { Kind } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import { worksWith } from '../../kinetic/part-works-with.ts';
import { genreGoalCopy } from '../../kinetic/genre-goal-copy.ts';
import { PartIcon } from './PartIcon.tsx';

/** The G14 card section: which parts this one meets in missions. */
export function PartWorksWith({ kind }: { kind: Kind }) {
  const t = genreGoalCopy();
  const kinds = worksWith(kind);
  return (
    <section class="part-works-with" aria-labelledby={'part-works-' + kind}>
      <h3 id={'part-works-' + kind}>{t.worksWith}</h3>
      {kinds.length ? (
        <ul>
          {kinds.map((other) => (
            <li key={other}>
              <PartIcon kind={other} />
              <span>{partName(other)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t.noPairs}</p>
      )}
    </section>
  );
}
