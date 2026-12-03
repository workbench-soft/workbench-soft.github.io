import type { EditorState } from './state.ts';
import { bindCampaign } from './campaign-ui.ts';
import { unproject } from './camera.ts';
import { el, text } from './dom.ts';
import { place, connectPart, nudge, rotate, remove, duplicate, chooseLevel } from './actions.ts';
import { bindGridSnap } from './grid-snap-ui.ts';

export function bindControls(s: EditorState) {
  bindGridSnap(s);
  el('place-center').addEventListener('click', () => {
    const x = (s.width / 2 - s.ox) / s.scale;
    const y = (s.height / 2 - s.oy) / s.scale;
    const point = s.orbit ? unproject(x - 480, y - 310, s.yaw, s.pitch) : { x: x - 480, y: y - 310 };
    place(s, point.x + 480, point.y + 310);
  });
  el('connect-selected').addEventListener('click', () => connectPart(s, s.selected));
  el('disconnect-selected').addEventListener('click', () => s.send({ t: 'disconnect', id: s.selected }));
  el('move-up').addEventListener('click', () => nudge(s, 0, -10));
  el('move-down').addEventListener('click', () => nudge(s, 0, 10));
  el('move-left').addEventListener('click', () => nudge(s, -10, 0));
  el('move-right').addEventListener('click', () => nudge(s, 10, 0));
  bindCampaign(s, chooseLevel);
  el('rotate-left').addEventListener('click', () => rotate(s, -1));
  el('rotate-right').addEventListener('click', () => rotate(s, 1));
  el('duplicate').addEventListener('click', () => duplicate(s));
  el('delete').addEventListener('click', () => remove(s));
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
