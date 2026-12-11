import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
import { supportsCustomSearch } from '../../shared/machine-custom-search-candidates.ts';
import { customPlayerCopy } from './custom-player-copy.ts';

type Props = {
  challenge: PlayerChallenge;
  placed: readonly Part[];
  busy: boolean;
  onSearch: () => void;
};

export function CustomPlayerSearch({ challenge, placed, busy, onSearch }: Props) {
  if (!supportsCustomSearch(challenge, placed)) return null;
  return (
    <button type="button" disabled={busy} onClick={onSearch}>
      {customPlayerCopy().search}
    </button>
  );
}
