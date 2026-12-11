import type { EditorState } from './state.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';
import { privateRoom } from './room-address.ts';
import { showNotice } from './workbench-notice-copy.ts';

export function bindTutorial(s: EditorState, firstVisit: boolean) {
  const learn = location.hash === '#learn' && privateRoom(s.room);
  if (learn) history.replaceState(null, '', location.pathname + location.search);
  let loaded: Promise<{ open: () => void }> | undefined;
  const mount = () => (loaded ??= import('./tutorial-ui.ts').then(({ mountTutorial }) => mountTutorial(s, learn)));
  const open = async () => {
    try {
      (await mount()).open();
    } catch {
      loaded = undefined;
      showNotice('helpFailed');
    }
  };
  document.getElementById('tutorial-help')?.addEventListener('click', () => void open());
  const saved = readTutorialProgress();
  if (learn || (saved?.active && saved.room === s.room)) void mount().catch(() => void open());
  else if (firstVisit) void open();
}
