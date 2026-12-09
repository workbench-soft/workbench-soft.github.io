import type { EditorState } from './state.ts';
import { rotateOrbit } from './orientation.ts';
import { world } from './viewport.ts';
import { moveTouch } from './pointer-touch.ts';
import { movePartDrag } from './part-drag.ts';
import { moveGroupDrag } from './group-drag.ts';
import { moveMarquee } from './selection-marquee.ts';
import { updatePlacement } from './placement-ui.ts';
import { moveRotationDrag } from './rotation-drag.ts';

export function bindPointerMove(s: EditorState, defer = (_event: PointerEvent) => false) {
  s.board.addEventListener('pointermove', (e) => {
    if (moveTouch(s, e) || defer(e)) return;
    if (s.activePointer !== null && e.pointerId !== s.activePointer) return;

    if (s.turning || s.pan) {
      s.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (s.samples.length > 20) s.samples.shift();
    }
    if (s.turning) {
      rotateOrbit(s, e.clientX - s.turning.x, e.clientY - s.turning.y);
      s.turning.x = e.clientX;
      s.turning.y = e.clientY;
    } else if (s.pan) {
      s.ox = e.clientX - s.pan.x;
      s.oy = e.clientY - s.pan.y;
    }
    const p = world(s, e);
    if (!s.turning && !s.pan && !moveRotationDrag(s, p, e.shiftKey) && !moveMarquee(s, e) && !moveGroupDrag(s, p))
      movePartDrag(s, p);
    s.ghost = p;
    if (s.placement) updatePlacement(s);
    const now = performance.now();
    if (now - s.lastCursor > 90 && s.connected) {
      s.lastCursor = now;
      s.send({ t: 'cursor', ...p });
    }
    s.invalidate();
  });
}
