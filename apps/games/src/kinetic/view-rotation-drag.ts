import type { EditorState } from './state.ts';
import { rotateOrbit } from './orientation.ts';
import { enableScene } from './scene-control.ts';
import { fit } from './viewport.ts';
import { updateToolbar } from './toolbar-ui.ts';
import { updateToolCursor } from './tool-cursor.ts';

export function setOrbitProjection(s: EditorState, enabled: boolean, fitScene = false) {
  s.orbit = enabled;
  s.scene?.setVisible(enabled);
  if (enabled) void enableScene(s);
  if (fitScene) fit(s);
  updateToolbar(s);
  s.invalidate();
}

export function beginViewRotation(s: EditorState, e: PointerEvent, control = false) {
  e.preventDefault();
  if (s.activePointer !== null || s.touch.points.size) return;
  s.board.focus({ preventScroll: true });
  s.board.setPointerCapture(e.pointerId);
  s.activePointer = e.pointerId;
  s.velocity = { x: 0, y: 0 };
  s.turning = { x: e.clientX, y: e.clientY, control, moved: false };
  updateToolCursor(s);
  s.invalidate();
}

export function moveViewRotation(s: EditorState, e: PointerEvent) {
  const drag = s.turning;
  if (!drag) return false;
  if (s.activePointer !== e.pointerId) return true;

  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return true;
  drag.moved = true;
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (!s.orbit) setOrbitProjection(s, true);
  rotateOrbit(s, dx, dy);
  s.invalidate();
  return true;
}

export function releasedOrbitControl(s: EditorState, e: PointerEvent) {
  const drag = s.turning;
  return (
    drag?.control &&
    !drag.moved &&
    Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4 &&
    !!document.elementFromPoint(e.clientX, e.clientY)?.closest('#orbit')
  );
}
