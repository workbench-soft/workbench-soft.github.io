import { useEffect, useRef, useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire as Wire } from '../../shared/machine-puzzle-builder.ts';
import { CustomPlayerConnections } from './CustomPlayerConnections.tsx';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { useCustomPlayer } from './use-custom-player.ts';
import { CustomPlayerPlacement } from './CustomPlayerPlacement.tsx';
import { CustomPlayerStartingParts } from './CustomPlayerStartingParts.tsx';
import { CustomPlayerPartList } from './CustomPlayerPartList.tsx';
import { CustomPlayerRecoveryStatus } from './CustomPlayerRecoveryStatus.tsx';
import { CustomPlayerPreview } from './CustomPlayerPreview.tsx';
import { CustomPlayerActions } from './CustomPlayerActions.tsx';
import { CustomPlayerReveal } from './CustomPlayerReveal.tsx';
import { customPlayerCopy, playerBrief } from './custom-player-copy.ts';
import { fill } from '../../kinetic/i18n/define.ts';

type Props = {
  challenge: PlayerChallenge;
  initial?: Part[];
  initialWires?: Wire[];
  onClose: () => void;
  onRemix?: (placed: readonly Part[], wires: readonly Wire[]) => void;
};

export function CustomPlayerPanel({ challenge, initial, initialWires, onClose, onRemix }: Props) {
  const player = useCustomPlayer(challenge, initial, initialWires);
  const { placed, wires, message, busy, place, change, connect, run, cancel, recovery } = player;
  const [editing, setEditing] = useState<Part>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const t = customPlayerCopy();
  return (
    <>
      <h3 ref={heading} tabIndex={-1}>
        {challenge.level.title}
      </h3>
      <p>{challenge.level.description}</p>
      {challenge.sourceRevisionId && <p>{fill(t.remixOf, { id: challenge.sourceRevisionId })}</p>}
      <p>{playerBrief(challenge, placed.length)}</p>
      <CustomPlayerPreview challenge={challenge} placed={placed} />
      <CustomPlayerStartingParts parts={challenge.level.parts} />
      <CustomPlayerReveal
        challenge={challenge}
        disabled={busy}
        onLoad={(parts) => change(parts, challenge.solutionWires ?? [])}
      />
      <fieldset disabled={busy}>
        <legend>{t.build}</legend>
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
        <CustomPlayerConnections challenge={challenge} placed={placed} wires={wires} onChange={connect} />
        <button
          type="button"
          disabled={!placed.length}
          onClick={() => {
            if (change([], [])) setEditing(undefined);
          }}
        >
          {t.clear}
        </button>
      </fieldset>
      <CustomPlayerActions
        {...{ challenge, placed, wires, busy, run, cancel, onClose, onRemix }}
        recovery={recovery.state.kind}
      />
      <output aria-live="polite">{message}</output>
      <CustomPlayerRecoveryStatus recovery={recovery} placed={placed} />
      <p>{t.note}</p>
    </>
  );
}
