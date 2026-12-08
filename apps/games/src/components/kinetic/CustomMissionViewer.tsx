import { useEffect, useRef } from 'preact/hooks';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { PARTS } from '../../shared/machine.ts';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';

export function CustomMissionViewer({ challenge, onClose }: { challenge: PlayerChallenge; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const { level, maxTicks } = challenge;
  const goal = level.goals[0];
  return (
    <section aria-label="Read-only verified mission">
      <h3 ref={heading} tabIndex={-1}>
        {level.title}
      </h3>
      <p>Viewer access · Read-only mission</p>
      <p>{level.description}</p>
      {challenge.sourceRevisionId && <p>Remix of revision: {challenge.sourceRevisionId}</p>}
      <p>
        Delivery target: ({goal.x}, {goal.y}). Maximum {maxTicks / 60} seconds. Part budget: {level.budget}.
      </p>
      <CustomPlayerPreview challenge={challenge} placed={[]} />
      <CustomPlayerStartingParts parts={level.parts} />
      <h4>Available part stock</h4>
      <ul>
        {Object.entries(PARTS).flatMap(([kind, spec]) => {
          const count = level.inventory[kind as keyof typeof PARTS];
          return count
            ? [
                <li key={kind}>
                  {spec.name}: {count}
                </li>,
              ]
            : [];
        })}
      </ul>
      <p>Ask the owner for a player link to build a construction. Viewer access never includes the private solution.</p>
      <button type="button" onClick={onClose}>
        Close mission viewer
      </button>
    </section>
  );
}
