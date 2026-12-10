import type { EditorState } from './state.ts';
import { moveViewRotation } from './view-rotation-drag.ts';
import { world } from './viewport.ts';
import { moveTouch } from './pointer-touch.ts';
import { movePartDrag } from './part-drag.ts';
import { moveGroupDrag } from './group-drag.ts';
import { moveMarquee } from './selection-marquee.ts';
import { updatePlacement } from './placement-ui.ts';
import { moveRotationDrag } from './rotation-drag.ts';
import { moveStretchDrag } from './part-stretch-drag.ts';

export function bindPointerMove(s: EditorState, defer = (_event: PointerEvent) => false) {
  s.board.addEventListener('pointermove', (e) => {
    if (moveViewRotation(s, e) || moveTouch(s, e) || defer(e)) return;
    if (s.activePointer !== null && e.pointerId !== s.activePointer) return;

    if (s.pan) {
      s.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (s.samples.length > 20) s.samples.shift();
      s.ox = e.clientX - s.pan.x;
      s.oy = e.clientY - s.pan.y;
    }
    const p = world(s, e);
    if (
      !s.pan &&
      !moveStretchDrag(s, p) &&
      !moveRotationDrag(s, p, e.shiftKey) &&
      !moveMarquee(s, e) &&
      !moveGroupDrag(s, p)
    )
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
