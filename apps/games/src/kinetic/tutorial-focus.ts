import { useCallback, useLayoutEffect } from 'preact/hooks';
import type { TutorialSession } from './tutorial-session.ts';
import { clearTutorialTarget, highlightTutorialTarget } from './tutorial-target.ts';

export function useTutorialFocus(session: TutorialSession) {
  const record = session.record;
  const stop = useCallback(() => {
    session.setActive(false);
    clearTutorialTarget(session.editor);
    document.getElementById('tutorial-help')?.focus({ preventScroll: true });
  }, [session]);
  useLayoutEffect(() => {
    if (session.active) highlightTutorialTarget(session.editor, record);
    else clearTutorialTarget(session.editor);
  }, [session.active, session.editor, record]);
  useLayoutEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !session.active || document.querySelector('dialog[open]'))
        return;
      if (!(event.target instanceof Element) || !event.target.closest('#tutorial-guide')) return;
      event.preventDefault();
      stop();
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [session, stop]);
  const advance = (skip = false) => {
    const index = session.record?.index;
    session.advance(skip);
    if (session.record?.index !== index) document.getElementById('tutorial-step-title')?.focus({ preventScroll: true });
  };
  return { stop, advance };
}
