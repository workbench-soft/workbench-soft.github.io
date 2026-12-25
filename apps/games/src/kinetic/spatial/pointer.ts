import { placementContext, placementUnchanged } from '../placement-context.ts';
import type { EditorState } from '../state.ts';
import { isSpatial } from './mode.ts';
import { rayAt, updateGhost } from './pick.ts';
import { placeUnder } from './place-under.ts';
import { beginPress } from './pointer-begin.ts';
import { finishSpatialPointer, moveSpatialPointer } from './pointer-motion.ts';
import type { SpatialRuntime } from './runtime.ts';
import { saveSpatialView, spatialSession } from './session.ts';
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
  let tap: { pointer: number; x: number; y: number; context: string } | undefined;
  const cancel = () => {
    if (!isSpatial(s)) return;
    tap = undefined;
    spatialSession(s).fingers.clear();
    finishSpatialPointer(s, false);
  };
  const placeAt = (e: PointerEvent) => {
    if (!placementUnchanged(s, tap?.context)) return;
    if (board.ownerDocument.elementFromPoint(e.clientX, e.clientY) !== board) return;
    placeUnder(s, rayAt(s, runtime.aimed(s), e));
  };
  board.addEventListener(
    'pointerdown',
    (e) => {
      if (!take(e)) return;
      const session = spatialSession(s);
      tap = undefined;
      finishSpatialPointer(s, false);
      board.focus({ preventScroll: true });
      board.setPointerCapture(e.pointerId);
      if (e.pointerType === 'touch') session.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (session.fingers.size < 2) {
        if (e.pointerType === 'touch' && s.placement) {
          tap = { pointer: e.pointerId, x: e.clientX, y: e.clientY, context: placementContext(s) };
          updateGhost(s, rayAt(s, runtime.aimed(s), e));
        } else session.drag = beginPress(s, runtime, e);
      }
      s.invalidate();
    },
    { capture: true },
  );
  board.addEventListener(
    'pointermove',
    (e) => {
      if (!take(e)) return;
      const session = spatialSession(s);
      if (tap?.pointer === e.pointerId && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 12) tap = undefined;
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
    if (tap?.pointer === e.pointerId) {
      if (commit && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) <= 12) placeAt(e);
      tap = undefined;
    }
    if (session.fingers.size === 2) saveSpatialView(session);
    session.fingers.delete(e.pointerId);
    if (session.drag?.pointer === e.pointerId) finishSpatialPointer(s, commit);
    s.invalidate();
  };
  board.addEventListener('pointerup', (e) => end(e, true), { capture: true });
  board.addEventListener('pointercancel', (e) => end(e, false), { capture: true });
  board.addEventListener('lostpointercapture', (e) => end(e, false), { capture: true });
  window.addEventListener('blur', cancel);
  screen.orientation?.addEventListener('change', cancel);
}
