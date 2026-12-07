import { useEffect, useRef, useState } from 'preact/hooks';
import { PARTS, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { useCustomPlayer } from './use-custom-player.ts';
import { CustomPlayerPlacement } from './CustomPlayerPlacement.tsx';
import { CustomPlayerSave } from './CustomPlayerSave.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';

type Props = { challenge: PlayerChallenge; initial?: Part[]; onClose: () => void };

export function CustomPlayerPanel({ challenge, initial, onClose }: Props) {
  const { placed, message, busy, place, change, run, cancel } = useCustomPlayer(challenge, initial);
  const [editing, setEditing] = useState<Part>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const goal = challenge.level.goals[0];
  return (
    <>
      <h3 ref={heading} tabIndex={-1}>
        {challenge.level.title}
      </h3>
      <p>{challenge.level.description}</p>
      <p>
        Deliver {PARTS[challenge.level.parts.find((p) => p.id === goal.id)!.kind].name} to ({goal.x}, {goal.y}). Maximum{' '}
        {challenge.maxTicks / 60} seconds. Parts used: {placed.length} / {challenge.level.budget}.
      </p>
      <CustomPlayerPreview challenge={challenge} placed={placed} />
      <CustomPlayerStartingParts parts={challenge.level.parts} />
      <fieldset disabled={busy}>
        <legend>Build your attempt</legend>
        <ul>
          {placed.map((part) => (
            <li key={part.id}>
              {PARTS[part.kind].name} at ({part.x}, {part.y})
              <button
                type="button"
                aria-label={'Edit ' + PARTS[part.kind].name + ' ' + part.id}
                onClick={() => setEditing(part)}
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={'Remove ' + PARTS[part.kind].name + ' ' + part.id}
                onClick={() => {
                  if (change(placed.filter((p) => p.id !== part.id)) && editing?.id === part.id) setEditing(undefined);
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <CustomPlayerPlacement
          key={editing?.id ?? 'new'}
          challenge={challenge}
          placed={placed}
          editing={editing}
          onPlace={place}
          onCancel={() => setEditing(undefined)}
        />
        <button
          type="button"
          disabled={!placed.length}
          onClick={() => {
            if (change([])) setEditing(undefined);
          }}
        >
          Clear added parts
        </button>
      </fieldset>
      <div class="campaign-actions">
        <button type="button" disabled={busy} onClick={() => void run()}>
          Test construction
        </button>
        {busy && (
          <button type="button" onClick={cancel}>
            Cancel test
          </button>
        )}
        <CustomPlayerSave challenge={challenge} placed={placed} disabled={busy} />
        <button type="button" onClick={onClose}>
          Close and discard unsaved changes
        </button>
      </div>
      <output aria-live="polite">{message}</output>
      <p>
        Save a checkpoint or export a file before leaving. Unsaved changes are discarded. No campaign credit is awarded.
      </p>
    </>
  );
}
