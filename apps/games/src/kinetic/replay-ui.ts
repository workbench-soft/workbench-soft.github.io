import { replayViewCopy } from './replay-view-copy.ts';
import { h, render } from 'preact';
import { ReplayLauncher } from '../components/kinetic/ReplayLauncher.tsx';
import { publishReplayAvailability } from './replay-availability.ts';
import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';

const rendered = new WeakMap<EditorState, string>(),
  opening = new WeakSet<EditorState>();
export function updateReplayControls(s: EditorState) {
  const reason = publishReplayAvailability(s);
  const root = document.getElementById('replay-panel');
  if (!root) return;
  const busy = opening.has(s),
    key = JSON.stringify([reason, busy]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  render(
    h(ReplayLauncher, {
      reason,
      opening: busy,
      onOpen: (capture) => {
        if (opening.has(s)) return;
        const launcherId = capture ? 'replay-capture' : 'replay-open';
        opening.add(s);
        updateReplayControls(s);
        void import('./replay-studio.ts')
          .then(({ openReplayStudio }) => openReplayStudio(s, capture, launcherId))
          .catch(() => updateFeedback('notice', replayViewCopy().studioFailed))
          .finally(() => {
            opening.delete(s);
            updateReplayControls(s);
          });
      },
    }),
    root,
  );
}
