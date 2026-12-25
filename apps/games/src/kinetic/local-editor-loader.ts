import { lazyContentCopy } from '../components/kinetic/lazy-content-copy.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import type { EditorState } from './state.ts';

type Start = (s: EditorState, id?: string) => Promise<void>;
const load = async (): Promise<Start> => (await import('./local-editor.ts')).startLocalEditor;

/** Only a local project needs its editor, so a room never downloads it. */
export async function openLocalEditor(s: EditorState, id?: string, fetch = load) {
  let start: Start;
  try {
    start = await fetch();
  } catch {
    showSaveStatus(s, 'local-unavailable');
    updateFeedback('notice', lazyContentCopy().failed);
    return;
  }
  await start(s, id);
}
