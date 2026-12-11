import type { EditorState } from '../state.ts';
import { commitPose } from './commit.ts';
import { centerOf, liftedPart, movedPart, panTarget, turnedPart } from './drag.ts';
import { isSpatial } from './mode.ts';
import { toScreen } from './overlay-2d.ts';
import { rayAt, updateGhost } from './pick.ts';
import { beginPress } from './pointer-begin.ts';
import type { SpatialRuntime } from './runtime.ts';
import { saveSpatialView, spatialSession } from './session.ts';
import { twoFingerOrbit, ORBIT_PER_PIXEL } from './touch.ts';
import { clampPitch } from './view-store.ts';

/**
 * Pointer input of a spatial mission. It listens in the capture phase and stops the planar
 * handlers, which map the pointer to the flat board. Planar designs pass straight through.
 */
export function bindSpatialPointers(s: EditorState, runtime: SpatialRuntime) {
  const take = (e: Event) => {
    if (!isSpatial(s)) return false;
    e.stopImmediatePropagation();
    e.preventDefault();
    return true;
  };
  const board = s.board;
  board.addEventListener(
    'pointerdown',
    (e) => {
      if (!take(e)) return;
      const session = spatialSession(s);
      board.setPointerCapture(e.pointerId);
      if (e.pointerType === 'touch') session.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      session.drag = session.fingers.size > 1 ? null : beginPress(s, runtime, e);
      s.invalidate();
    },
    { capture: true },
  );
  board.addEventListener(
    'pointermove',
    (e) => {
      if (!take(e)) return;
      const session = spatialSession(s);
      const finger = session.fingers.get(e.pointerId);
      if (finger && session.fingers.size === 2) {
        const [a, b] = [...session.fingers.values()];
        const before = [{ ...a }, { ...b }] as const;
        Object.assign(finger, { x: e.clientX, y: e.clientY });
        Object.assign(session, twoFingerOrbit(session, before, [a, b]));
        return s.invalidate();
      }
      if (finger) Object.assign(finger, { x: e.clientX, y: e.clientY });
      const drag = session.drag;
      const camera = runtime.aimed(s);
      if (!drag) {
        if (s.placement) updateGhost(s, rayAt(s, camera, e));
        return s.invalidate();
      }
      if (drag.mode === 'orbit' || drag.mode === 'pan') {
        const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
        Object.assign(drag, { x: e.clientX, y: e.clientY });
        if (drag.mode === 'pan' || session.view !== 'perspective') panTarget(s, camera, dx, dy);
        else
          Object.assign(session, {
            yaw: session.yaw - dx * ORBIT_PER_PIXEL,
            pitch: clampPitch(session.pitch + dy * ORBIT_PER_PIXEL),
          });
        return s.invalidate();
      }
      const r = board.getBoundingClientRect();
      const centre = toScreen(camera, centerOf(drag.base), s.width, s.height);
      const next =
        drag.mode === 'move'
          ? movedPart(s, drag, rayAt(s, camera, e))
          : drag.mode === 'height'
            ? liftedPart(s, drag, e.clientY)
            : turnedPart(drag, { x: centre.x + r.left, y: centre.y + r.top }, e);
      if (!next) return;
      drag.moved = true;
      s.current.set(next.id, next);
      s.invalidate();
    },
    { capture: true },
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (!take(e)) return;
    const session = spatialSession(s);
    session.fingers.delete(e.pointerId);
    const drag = session.drag;
    session.drag = null;
    if (drag?.mode === 'orbit' || drag?.mode === 'pan') saveSpatialView(session);
    else if (drag?.moved) {
      const next = s.current.get(drag.base.id);
      if (commit && next) commitPose(s, drag.base, next);
      else s.current.set(drag.base.id, drag.base);
    }
    s.invalidate();
  };
  board.addEventListener('pointerup', (e) => end(e, true), { capture: true });
  board.addEventListener('pointercancel', (e) => end(e, false), { capture: true });
}
