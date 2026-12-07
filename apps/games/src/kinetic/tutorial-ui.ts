import { h, render } from 'preact';
import { TutorialApp } from '../components/kinetic/TutorialApp.tsx';
import type { EditorState } from './state.ts';
import { TutorialSession } from './tutorial-session.ts';
import { bindTutorialObserver } from './tutorial-bridge.ts';
import { clearTutorialTarget } from './tutorial-target.ts';
import { bindTutorialCamera } from './tutorial-camera.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';
import { updateTutorialLibrary } from './tutorial-library.ts';

export function mountTutorial(s: EditorState, learn: boolean) {
  const root = document.getElementById('tutorial-root');
  if (!root) throw new Error('Tutorial surface unavailable.');
  let request = 0;
  let revision = 0;
  let ready = false;
  let suspended = false;
  let camera: ReturnType<typeof bindTutorialCamera> | undefined;
  const show = () => {
    if (!ready || suspended) return;
    updateTutorialLibrary(session.record, s.room);
    camera?.update();
    // Session fields mutate in place; Signals must see a changed prop for each notified view.
    render(h(TutorialApp, { session, request, revision: ++revision }), root);
  };
  let session = new TutorialSession(s, learn, show);
  ready = true;
  camera = bindTutorialCamera(session, learn);
  const release = bindTutorialObserver(s, () => {
    if (suspended) return;
    camera?.update();
    session.update();
  });
  const releaseSound = s.sound.subscribe(() => {
    if (!suspended) session.update();
  });
  const invited = (event: Event) => {
    if (!suspended && event instanceof CustomEvent && typeof event.detail === 'string') session.update(event.detail);
  };
  window.addEventListener('kinetic-tutorial-invitation', invited);
  window.addEventListener('pagehide', (event) => {
    suspended = true;
    clearTutorialTarget(s);
    camera?.dispose();
    if (event.persisted) return;
    release();
    releaseSound();
    window.removeEventListener('kinetic-tutorial-invitation', invited);
    render(null, root);
  });
  session.update();
  camera.update();
  show();
  const restore = () => {
    session = new TutorialSession(s, false, show);
    suspended = false;
    session.update();
  };
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      restore();
      show();
    }
  });
  return {
    open: () => {
      const latest = readTutorialProgress();
      if (JSON.stringify(latest) !== JSON.stringify(session.record)) restore();
      request++;
      show();
    },
  };
}
