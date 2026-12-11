import type { EditorState } from '../state.ts';
import { isSpatial } from './mode.ts';
import { rayAt, updateGhost } from './pick.ts';
import { beginPress } from './pointer-begin.ts';
import { finishSpatialPointer, moveSpatialPointer } from './pointer-motion.ts';
import type { SpatialRuntime } from './runtime.ts';
import { spatialSession } from './session.ts';
import { twoFingerOrbit } from './touch.ts';

/**
 * Spatial pointers take precedence over planar board input. A second finger
 * cancels the edit before camera movement, and only the owning pointer can commit.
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
      finishSpatialPointer(s, false);
      board.setPointerCapture(e.pointerId);
      if (e.pointerType === 'touch') session.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (session.fingers.size < 2) session.drag = beginPress(s, runtime, e);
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
      if (session.fingers.size > 1) return;
      const camera = runtime.aimed(s);
      if (session.drag) moveSpatialPointer(s, session.drag, camera, e);
      else if (s.placement) {
        updateGhost(s, rayAt(s, camera, e));
        s.invalidate();
      }
    },
    { capture: true },
  );
  const end = (e: PointerEvent, commit: boolean) => {
    if (!take(e)) return;
    const session = spatialSession(s);
    session.fingers.delete(e.pointerId);
    if (session.drag?.pointer === e.pointerId) finishSpatialPointer(s, commit);
    s.invalidate();
  };
  board.addEventListener('pointerup', (e) => end(e, true), { capture: true });
  board.addEventListener('pointercancel', (e) => end(e, false), { capture: true });
  board.addEventListener('lostpointercapture', (e) => end(e, false), { capture: true });
  window.addEventListener('blur', () => {
    if (!isSpatial(s)) return;
    spatialSession(s).fingers.clear();
    finishSpatialPointer(s, false);
  });
}
