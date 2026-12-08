import { useState } from 'preact/hooks';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import { clearTutorialProgress } from '../../kinetic/tutorial-browser-storage.ts';
import { queueTutorialWelcome } from '../../kinetic/tutorial-replay.ts';

const labels = {
  en: {
    reset: 'Reset tutorial',
    success: 'Tutorial reset. Start guided practice again. Your workshops are unchanged.',
    error: 'Could not reset tutorial progress. Allow browser storage and try again.',
    sessionOnly: 'Tutorial reset, but the browser could not save the welcome reminder.',
  },
  ru: {
    reset: 'Сбросить обучение',
    success: 'Обучение сброшено. Начните заново. Ваши мастерские не изменены.',
    error: 'Не удалось сбросить прогресс. Разрешите хранение данных в браузере и повторите.',
    sessionOnly: 'Обучение сброшено, но браузер не сохранил напоминание.',
  },
};

export function TutorialReset({ session, busy }: { session: TutorialSession; busy: boolean }) {
  const copy = labels[session.language];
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
