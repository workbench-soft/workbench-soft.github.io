import type { SoundLevels } from '../../kinetic/sound-settings.ts';
import type { SoundStatus } from '../../kinetic/sound-status.ts';

const messages: Record<SoundStatus, string> = {
  off: 'Sound is off. Your levels are kept.',
  waiting: 'Ready to start. Preview sound or use the workshop.',
  loading: 'Starting sound…',
  ready: 'Sound is ready. Effects and music follow the machine.',
  interrupted: 'Sound was interrupted. Retry to resume.',
  failed: 'Sound couldn’t start. Retry when you’re ready.',
  unavailable: 'Audio isn’t available in this browser. The workshop still works.',
  disconnected: 'Sound is paused while the room reconnects.',
  hidden: 'Sound is paused while this tab is hidden.',
};

export function SoundFeedback({ status, levels, saved }: { status: SoundStatus; levels: SoundLevels; saved: boolean }) {
  let message = messages[status];
  if (status === 'ready' || status === 'waiting') {
    if (levels.master === 0) message = 'Master volume is at 0%. Raise it to hear sound.';
    else if (levels.effects === 0 && levels.music === 0)
      message = 'Effects and music are muted. Raise a channel to hear it.';
  }
  return (
    <div class="sound-feedback">
      <output id="sound-status" aria-live="polite" aria-atomic="true" data-sound-status={status}>
        {message}
      </output>
      <output id="sound-save-status" class="sound-help" aria-live="polite" aria-atomic="true" data-saved={saved}>
        {saved ? 'Settings saved on this device.' : 'Settings couldn’t be saved. They apply for this session.'}
      </output>
    </div>
  );
}
