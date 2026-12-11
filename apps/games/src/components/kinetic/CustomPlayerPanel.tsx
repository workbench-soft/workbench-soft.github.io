import { useEffect, useRef, useState } from 'preact/hooks';
import { PARTS, type Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { useCustomPlayer } from './use-custom-player.ts';
import { CustomPlayerPlacement } from './CustomPlayerPlacement.tsx';
import { CustomPlayerSave } from './CustomPlayerSave.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';
import { CustomPlayerPartList } from './CustomPlayerPartList.tsx';
import { CustomPlayerRecoveryStatus } from './CustomPlayerRecoveryStatus.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { CustomPlayerSearch } from './CustomPlayerSearch.tsx';
import { CustomPlayerReveal } from './CustomPlayerReveal.tsx';

type Props = {
  challenge: PlayerChallenge;
  initial?: Part[];
  onClose: () => void;
  onRemix?: (placed: readonly Part[]) => void;
};

export function CustomPlayerPanel({ challenge, initial, onClose, onRemix }: Props) {
  const { placed, message, busy, place, change, run, cancel, recovery } = useCustomPlayer(challenge, initial);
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
      {challenge.sourceRevisionId && <p>Remix of revision: {challenge.sourceRevisionId}</p>}
      <p>
        Deliver {PARTS[challenge.level.parts.find((p) => p.id === goal.id)!.kind].name} to ({goal.x}, {goal.y}). Maximum{' '}
        {challenge.maxTicks / 60} seconds. Parts used: {placed.length} / {challenge.level.budget}.
      </p>
      <CustomPlayerPreview challenge={challenge} placed={placed} />
      <CustomPlayerStartingParts parts={challenge.level.parts} />
      <CustomPlayerReveal challenge={challenge} disabled={busy} onLoad={change} />
      <fieldset disabled={busy}>
        <legend>Build your attempt</legend>
        <CustomPlayerPartList
          placed={placed}
          onEdit={setEditing}
          onRemove={(part) => {
            if (change(placed.filter((p) => p.id !== part.id)) && editing?.id === part.id) setEditing(undefined);
          }}
        />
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
        <CustomPlayerSearch challenge={challenge} placed={placed} busy={busy} onSearch={() => void run(true)} />
        {busy && (
          <button type="button" onClick={cancel}>
            Cancel test
          </button>
        )}
        <CustomPlayerSave challenge={challenge} placed={placed} disabled={busy} />
        {onRemix && (
          <button
            type="button"
            disabled={busy || !placed.length || recovery.state.kind === 'saving'}
            onClick={() => onRemix(placed)}
          >
            Create private remix draft
          </button>
        )}
        <button type="button" disabled={recovery.state.kind === 'saving'} onClick={onClose}>
          {recovery.state.kind === 'failed' ? 'Close and discard unsaved changes' : 'Close player attempt'}
        </button>
      </div>
      <output aria-live="polite">{message}</output>
      <CustomPlayerRecoveryStatus recovery={recovery} placed={placed} />
      <p>
        Use checkpoints or export for permanent copies. Recovery stays on this device. No campaign credit is awarded.
      </p>
    </>
  );
}
