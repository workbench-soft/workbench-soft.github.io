import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import type { Part } from '../../shared/machine.ts';
import { supportsCustomSearch } from '../../shared/machine-custom-search-candidates.ts';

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
      Search nearby support positions
    </button>
  );
}
