import type { EditorState } from './state.ts';
import { world } from './viewport.ts';
import { snapPoint } from './grid-snap.ts';

export function bindPointerMove(s: EditorState) {
  s.board.addEventListener('pointermove', (e) => {
    if (s.activePointer !== null && e.pointerId !== s.activePointer) return;
    const p = world(s, e);
    if (s.turning) {
      s.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (s.samples.length > 20) s.samples.shift();
      s.yaw = Math.max(-1.15, Math.min(1.15, s.turning.yaw + (e.clientX - s.turning.x) * 0.006));
      s.pitch = Math.max(-1.05, Math.min(1.05, s.turning.pitch + (e.clientY - s.turning.y) * 0.006));
    } else if (s.pan) {
      s.ox = e.clientX - s.pan.x;
      s.oy = e.clientY - s.pan.y;
    } else if (s.drag) {
      const part = s.current.get(s.drag.id);
      if (part) {
        const target = { x: s.drag.x + p.x - s.drag.startX, y: s.drag.y + p.y - s.drag.startY };
        Object.assign(part, snapPoint(target, s.gridStep));
      }
    }
    s.ghost = p;
    const now = performance.now();
    if (now - s.lastCursor > 90 && s.connected) {
      s.lastCursor = now;
      s.send({ t: 'cursor', ...p });
    }
    s.invalidate();
  });
}
