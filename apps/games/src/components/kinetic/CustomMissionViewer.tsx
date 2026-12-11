import { useEffect, useRef } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { PARTS, type Kind } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { customWorkshopsCopy } from '../../kinetic/custom-workshops-copy.ts';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';

export function CustomMissionViewer({ challenge, onClose }: { challenge: PlayerChallenge; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const { level, maxTicks } = challenge;
  const goal = level.goals[0];
  const t = customWorkshopsCopy();
  return (
    <section aria-label={t.viewer} lang={t.lang}>
      <h3 ref={heading} tabIndex={-1}>
        {level.title}
      </h3>
      <p>{t.access}</p>
      <p>{level.description}</p>
      {challenge.sourceRevisionId && <p>{fill(t.remixOf, { id: challenge.sourceRevisionId })}</p>}
      <p>{t.count(t.summary, maxTicks / 60, { x: goal.x, y: goal.y, budget: level.budget })}</p>
      <CustomPlayerPreview challenge={challenge} placed={[]} />
      <CustomPlayerStartingParts parts={level.parts} />
      <h4>{t.stock}</h4>
      <ul>
        {(Object.keys(PARTS) as Kind[]).flatMap((kind) => {
          const count = level.inventory[kind];
          return count
            ? [
                <li key={kind}>
                  {partName(kind)}: {count}
                </li>,
              ]
            : [];
        })}
      </ul>
      <p>{t.askOwner}</p>
      <button type="button" onClick={onClose}>
        {t.close}
      </button>
    </section>
  );
}
