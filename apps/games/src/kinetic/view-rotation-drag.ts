import type { EditorState } from './state.ts';
import { rotateOrbit } from './orientation.ts';
import { resetOrbit } from './orbit-step.ts';
import { enableScene } from './scene-control.ts';
import { fit, hit, world } from './viewport.ts';
import { inspector } from './inspector.ts';
import { selectGroupMember } from './saved-group-selection.ts';
import { updateToolbar } from './toolbar-ui.ts';
import { pointerTool, updateToolCursor } from './tool-cursor.ts';

export function setOrbitProjection(s: EditorState, enabled: boolean, fitScene = false) {
  s.orbit = enabled;
  s.scene?.setVisible(enabled);
  if (enabled) void enableScene(s);
  if (fitScene) fit(s);
  updateToolbar(s);
  s.invalidate();
}

type RotationDrag = NonNullable<EditorState['turning']>;

export function beginViewRotation(s: EditorState, e: PointerEvent, source: RotationDrag['source']) {
  e.preventDefault();
  if (s.activePointer !== null || s.touch.points.size) return;
  s.board.focus({ preventScroll: true });
  s.board.setPointerCapture(e.pointerId);
  s.activePointer = e.pointerId;
  s.velocity = { x: 0, y: 0 };
  if (source === 'modifier') s.heldTool = 'orbit';
  s.turning = { x: e.clientX, y: e.clientY, source, moved: false };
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
  // A drag left pushes the board's left edge away, as if the hand turns the board itself.
  rotateOrbit(s, -dx, dy);
  s.invalidate();
  return true;
}

export function completeRotationPress(s: EditorState, drag: RotationDrag | null, e: PointerEvent) {
  if (!drag || drag.source === 'middle' || drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 4)
    return;
  const target = s.board.ownerDocument.elementFromPoint(e.clientX, e.clientY);
  if (drag.source === 'control' && target?.closest('#orbit')) {
    if (e.ctrlKey) resetOrbit(s);
    else setOrbitProjection(s, !s.orbit, true);
  }
  if (drag.source !== 'modifier' || target !== s.board || !s.connected || s.placement || pointerTool(s) !== 'select')
    return;
  const { x, y } = world(s, e);
  const part = hit(s, x, y);
  if (!part) return;
  s.firstLink = '';
  selectGroupMember(s, part.id);
  inspector(s);
}
