import type { EditorState } from './state.ts';
import { world } from './viewport.ts';
import { placementSnap } from './placement-snap.ts';
import { moveTouch } from './pointer-touch.ts';

export function bindPointerMove(s: EditorState) {
  s.board.addEventListener('pointermove', (e) => {
    if (moveTouch(s, e)) return;
    if (s.activePointer !== null && e.pointerId !== s.activePointer) return;
    const p = world(s, e);
    if (s.turning || s.pan) {
      s.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (s.samples.length > 20) s.samples.shift();
    }
    if (s.turning) {
      s.yaw = Math.max(-1.15, Math.min(1.15, s.turning.yaw + (e.clientX - s.turning.x) * 0.006));
      s.pitch = Math.max(-1.05, Math.min(1.05, s.turning.pitch + (e.clientY - s.turning.y) * 0.006));
    } else if (s.pan) {
      s.ox = e.clientX - s.pan.x;
      s.oy = e.clientY - s.pan.y;
    } else if (s.drag) {
      const part = s.current.get(s.drag.id);
      if (part) {
        const target = { x: s.drag.x + p.x - s.drag.startX, y: s.drag.y + p.y - s.drag.startY };
        const snap = placementSnap(s, { ...part, ...target });
        Object.assign(part, { x: snap.x, y: snap.y });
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
