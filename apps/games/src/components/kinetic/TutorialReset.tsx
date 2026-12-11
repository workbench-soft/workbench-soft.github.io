import { useState } from 'preact/hooks';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import { clearTutorialProgress } from '../../kinetic/tutorial-browser-storage.ts';
import { queueTutorialWelcome } from '../../kinetic/tutorial-replay.ts';
import { tutorialResetCopy } from '../../kinetic/tutorial-reset-copy.ts';

export function TutorialReset({ session, busy }: { session: TutorialSession; busy: boolean }) {
  const copy = tutorialResetCopy(session.language);
  const [status, setStatus] = useState<'' | 'success' | 'error' | 'sessionOnly'>('');
  const reset = () => {
    if (!clearTutorialProgress()) {
      setStatus('error');
      return;
    }
    session.resetProgress();
    setStatus(queueTutorialWelcome() ? 'success' : 'sessionOnly');
  };
  return (
    <div class="tutorial-reset" lang={session.language}>
      <button id="tutorial-reset" type="button" disabled={busy} onClick={reset}>
        {copy.reset}
      </button>
      <output aria-live="polite">{status ? copy[status] : ''}</output>
    </div>
  );
}
