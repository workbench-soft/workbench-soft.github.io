import { useState } from 'preact/hooks';
import { mapCopy } from '../../kinetic/map-copy.ts';

type Props = { enabled: boolean; onSkip: () => boolean };

/** Sets a hard curated mission aside and opens the next one. The map keeps it playable. */
export function MissionSkip({ enabled, onSkip }: Props) {
  const t = mapCopy();
  const [done, setDone] = useState(false);
  return (
    <p class="mission-skip">
      <button type="button" data-mission-skip disabled={!enabled} onClick={() => setDone(onSkip())}>
        {t.skip}
      </button>
      <output aria-live="polite">{done ? t.skipDone : ''}</output>
    </p>
  );
}
