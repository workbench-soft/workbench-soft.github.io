import type { Part } from '../../shared/machine.ts';
import type { ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { customPlayerCopy } from './custom-player-copy.ts';
import { CustomPlayerSave } from './CustomPlayerSave.tsx';
import { CustomPlayerSearch } from './CustomPlayerSearch.tsx';

type Props = {
  challenge: PlayerChallenge;
  placed: readonly Part[];
  wires: readonly ReferenceWire[];
  busy: boolean;
  recovery: 'idle' | 'saving' | 'saved' | 'failed';
  run: (search?: boolean) => Promise<void>;
  cancel: () => void;
  onClose: () => void;
  onRemix?: (placed: readonly Part[], wires: readonly ReferenceWire[]) => void;
};

/** Test, search, save, remix and close buttons under the player's construction. */
export function CustomPlayerActions({
  challenge,
  placed,
  wires,
  busy,
  recovery,
  run,
  cancel,
  onClose,
  onRemix,
}: Props) {
  const t = customPlayerCopy();
  return (
    <div class="campaign-actions">
      <button type="button" disabled={busy} onClick={() => void run()}>
        {t.test}
      </button>
      <CustomPlayerSearch
        challenge={challenge}
        placed={wires.length ? [] : placed}
        busy={busy}
        onSearch={() => void run(true)}
      />
      {busy && (
        <button type="button" onClick={cancel}>
          {t.cancelTest}
        </button>
      )}
      <CustomPlayerSave challenge={challenge} placed={placed} wires={wires} disabled={busy} />
      {onRemix && (
        <button
          type="button"
          disabled={busy || !placed.length || recovery === 'saving'}
          onClick={() => onRemix(placed, wires)}
        >
          {t.remix}
        </button>
      )}
      <button type="button" disabled={recovery === 'saving'} onClick={onClose}>
        {recovery === 'failed' ? t.closeDiscard : t.close}
      </button>
    </div>
  );
}
