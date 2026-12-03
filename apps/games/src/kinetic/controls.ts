import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';
import { connectPart } from './actions.ts';
import { bindGridSnap } from './grid-snap-ui.ts';

export function bindControls(s: EditorState) {
  bindGridSnap(s);
  el('connect-selected').addEventListener('click', () => connectPart(s, s.selected));
  el('disconnect-selected').addEventListener('click', () => s.send({ t: 'disconnect', id: s.selected }));
  el('share').addEventListener('click', async () => {
    try {
      const invite = new URL('/games/kinetic/', 'https://games.workbench-soft.com');
      invite.searchParams.set('room', s.room);
      await navigator.clipboard.writeText(invite.href);
      text('notice', 'Invite copied. Anyone with the link can edit.');
    } catch {
      prompt('Copy invite link', location.href);
    }
  });
}
