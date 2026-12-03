import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { updateFeedback } from './feedback-ui.ts';
import { bindGridSnap } from './grid-snap-ui.ts';

export function bindControls(s: EditorState) {
  bindGridSnap(s);
  el('share').addEventListener('click', async () => {
    try {
      const invite = new URL('/games/kinetic/', 'https://games.workbench-soft.com');
      invite.searchParams.set('room', s.room);
      await navigator.clipboard.writeText(invite.href);
      updateFeedback('notice', 'Invite copied. Anyone with the link can edit.');
    } catch {
      prompt('Copy invite link', location.href);
    }
  });
}
