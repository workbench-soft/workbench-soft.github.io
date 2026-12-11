import type { useCustomRecovery } from './use-custom-recovery.ts';
import type { Part } from '../../shared/machine.ts';
import { customPlayerCopy } from './custom-player-copy.ts';

type Props = { recovery: ReturnType<typeof useCustomRecovery>; placed: readonly Part[] };
export function CustomPlayerRecoveryStatus({ recovery, placed }: Props) {
  return (
    <div>
      <output aria-live="polite">{recovery.state.message}</output>
      {recovery.state.kind === 'failed' && (
        <button type="button" onClick={() => recovery.save(placed)}>
          {customPlayerCopy().retry}
        </button>
      )}
    </div>
  );
}
