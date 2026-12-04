import type { EditorState } from './state.ts';
import type { LocalRun } from './local-run.ts';
import type { LocalRunPersistence } from './local-run-persistence.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { localController } from './local-edit-session.ts';

export function localRunSaver(
  s: EditorState,
  persistence: Pick<LocalRunPersistence, 'save'>,
  currentRun: () => LocalRun | undefined,
  show: () => void,
) {
  let latest = 0;
  return () => {
    const current = currentRun();
    if (!current) return;
    const generation = ++latest;
    if (!localController(s)?.blocked) showSaveStatus(s, 'local-saving');
    return persistence
      .save(current)
      .then(() => {
        if (currentRun() === current && generation === latest && !localController(s)?.blocked) {
          showSaveStatus(s, 'local-saved');
        }
      })
      .catch((error) => {
        if (currentRun() !== current || generation !== latest) return;
        current.pause();
        if (!localController(s)?.blocked) showSaveStatus(s, 'local-run-error');
        updateFeedback('notice', error instanceof Error ? error.message : 'The local run could not be saved.');
        show();
      });
  };
}
