import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { TutorialCopy } from './tutorial-copy.ts';
import { tutorialGuidanceCopy } from './tutorial-guidance-copy.ts';
import type { TutorialLanguage } from './tutorial-types.ts';

export function useTutorialDialog(
  request: number,
  copy: TutorialCopy,
  language: TutorialLanguage,
  onStart: (current: () => boolean) => Promise<void>,
  onResume: () => void,
) {
  const dialog = useRef<HTMLDialogElement>(null);
  const intent = useRef(0);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState('');
  useLayoutEffect(() => {
    if (request > 0 && !dialog.current?.open) {
      setError('');
      setOpened(true);
      dialog.current?.showModal();
    }
  }, [request]);
  const close = () => dialog.current?.close();
  const closed = () => {
    intent.current++;
    pending.current = false;
    setBusy(false);
    setOpened(false);
    if (!document.querySelector('dialog[open]'))
      document.getElementById('tutorial-help')?.focus({ preventScroll: true });
  };
  async function start(action: typeof onStart = onStart) {
    if (pending.current) return;
    pending.current = true;
    const token = ++intent.current;
    const current = () => intent.current === token && dialog.current?.open === true;
    setBusy(true);
    setError('');
    try {
      await action(current);
      if (current()) close();
    } catch (failure) {
      if (current())
        setError(
          failure instanceof Error && failure.message.startsWith('Browser storage')
            ? tutorialGuidanceCopy(language).storageError
            : copy.startError,
        );
    } finally {
      if (current()) {
        pending.current = false;
        setBusy(false);
      }
    }
  }
  function resume() {
    try {
      onResume();
      close();
    } catch {
      setError(copy.returnError);
    }
  }
  return { dialog, close, closed, busy, opened, error, start, resume };
}
