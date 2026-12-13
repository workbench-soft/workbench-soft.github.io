import { useState } from 'preact/hooks';
import type { Part } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import { revealCopy } from '../../kinetic/custom-reveal-copy.ts';

type Props = { challenge: PlayerChallenge; disabled: boolean; onLoad: (parts: Part[]) => boolean };
// Shown only when the author shared help; the player decides when to open it.
export function CustomPlayerReveal({ challenge, disabled, onLoad }: Props) {
  const [loaded, setLoaded] = useState(false);
  const { hint, solution } = challenge;
  if (!hint && !solution) return null;
  const text = revealCopy();
  return (
    <div class="custom-player-reveal" lang={text.lang}>
      {hint && (
        <details>
          <summary>{text.showHint}</summary>
          <p>{hint}</p>
        </details>
      )}
      {solution && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setLoaded(onLoad(solution.map((part) => ({ ...part }))))}
        >
          {text.loadSolution}
        </button>
      )}
      <output aria-live="polite">{loaded ? text.loaded : ''}</output>
    </div>
  );
}
