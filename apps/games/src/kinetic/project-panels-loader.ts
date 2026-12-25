import { AboutWindow } from '../components/kinetic/part-about-lazy.ts';
import type { EditorState } from './state.ts';

type Update = (s: EditorState) => void;
const RETRY_MS = 3000;
const firstFrame = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
const load = async () => {
  await firstFrame();
  // Fetched early, so the About button opens its window at once.
  void AboutWindow.load().catch(() => {});
  return (await import('./project-panels.ts')).updateProjectPanels;
};

/** Loads the panels after the first frame. After a failure a later update, or a person who needs them, tries again. */
export function lazyPanels(fetch: () => Promise<Update> = load) {
  let panels: Update | undefined;
  let loading: Promise<void> | undefined;
  let latest: EditorState | undefined;
  let retryAt = 0;
  const ready = (): Promise<void> => {
    loading ??= fetch().then(
      (loaded) => {
        panels = loaded;
        if (latest) loaded(latest);
      },
      (error) => {
        loading = undefined;
        retryAt = Date.now() + RETRY_MS;
        throw error;
      },
    );
    return loading;
  };
  const update: Update = (s) => {
    latest = s;
    if (panels) panels(s);
    else if (Date.now() >= retryAt) ready().catch(() => {});
  };
  return { ready, update };
}

export const projectPanels = lazyPanels();
