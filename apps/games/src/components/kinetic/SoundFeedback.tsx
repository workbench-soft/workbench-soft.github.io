import type { SoundLevels } from '../../kinetic/sound-settings.ts';
import type { SoundStatus } from '../../kinetic/sound-status.ts';

import { workbenchControlsCopy } from './workbench-controls-copy.ts';

export function SoundFeedback({ status, levels, saved }: { status: SoundStatus; levels: SoundLevels; saved: boolean }) {
  const t = workbenchControlsCopy();
  let message: string = t.status[status];
  if (status === 'ready' || status === 'waiting') {
    if (levels.master === 0) message = t.masterZero;
    else if (levels.effects === 0 && levels.music === 0) message = t.channelsMuted;
  }
  return (
    <div class="sound-feedback" lang={t.lang}>
      <output id="sound-status" aria-live="polite" aria-atomic="true" data-sound-status={status}>
        {message}
      </output>
      <output id="sound-save-status" class="sound-help" aria-live="polite" aria-atomic="true" data-saved={saved}>
        {saved ? t.saved : t.notSaved}
      </output>
    </div>
  );
}
