import type { EditorState } from './state.ts';
import { type Kind } from '../shared/machine.ts';
import { LEVELS } from '../shared/machine-levels.ts';
import { unproject } from './camera.ts';
import { el, text } from './dom.ts';
import { inspector, setTool } from './inspector.ts';
import { place, connectPart, nudge, rotate, remove, duplicate, chooseLevel } from './actions.ts';
import { enableScene } from './scene-control.ts';
import { fit, zoom } from './viewport.ts';
import { finish } from './pointer-input.ts';

export function bindControls(s: EditorState) {
  el<HTMLSelectElement>('part-picker').addEventListener('change', (e) => {
    s.selected = (e.target as HTMLSelectElement).value;
    inspector(s);
  });
  el('place-center').addEventListener('click', () => {
    const x = (s.width / 2 - s.ox) / s.scale;
    const y = (s.height / 2 - s.oy) / s.scale;
    const point = s.orbit ? unproject(x - 480, y - 310, s.yaw, s.pitch) : { x: x - 480, y: y - 310 };
    place(s, point.x + 480, point.y + 310);
  });
  el('connect-selected').addEventListener('click', () => connectPart(s, s.selected));
  el('move-up').addEventListener('click', () => nudge(s, 0, -10));
  el('move-down').addEventListener('click', () => nudge(s, 0, 10));
  el('move-left').addEventListener('click', () => nudge(s, -10, 0));
  el('move-right').addEventListener('click', () => nudge(s, 10, 0));
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-kind]')) {
    button.addEventListener('click', () => setTool(s, 'select', button.dataset.kind as Kind));
  }
  el<HTMLSelectElement>('level').addEventListener('change', () =>
    chooseLevel(s, Number(el<HTMLSelectElement>('level').value)),
  );
  el('next-level').addEventListener('click', () => chooseLevel(s, s.level + 1 < LEVELS.length ? s.level + 1 : -1));
  el('orbit').addEventListener('click', () => {
    s.orbit = !s.orbit;
    s.scene?.setVisible(s.orbit);
    if (s.orbit) void enableScene(s);
    s.velocity = { x: 0, y: 0 };
    el('orbit').setAttribute('aria-pressed', String(s.orbit));
    setTool(s, s.orbit ? 'pan' : 'select');
    fit(s);
    text('notice', s.orbit ? 'Drag to orbit. Select tool to edit; right-drag to orbit.' : 'Precision 2D view.');
  });
  el('select').addEventListener('click', () => setTool(s, 'select'));
  el('pan').addEventListener('click', () => setTool(s, 'pan'));
  el('link').addEventListener('click', () => setTool(s, 'link'));
  el('play').addEventListener('click', () => {
    finish(s, false);
    setTool(s, 'select');
    s.send({ t: 'play' });
  });
  el('pause').addEventListener('click', () => s.send({ t: 'pause' }));
  el('reset').addEventListener('click', () => s.send({ t: 'reset' }));
  el('rotate-left').addEventListener('click', () => rotate(s, -1));
  el('rotate-right').addEventListener('click', () => rotate(s, 1));
  el('duplicate').addEventListener('click', () => duplicate(s));
  el('delete').addEventListener('click', () => remove(s));
  el('zoom-in').addEventListener('click', () => zoom(s, 1.25));
  el('zoom-out').addEventListener('click', () => zoom(s, 0.8));
  el('zoom-reset').addEventListener('click', () => fit(s));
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
