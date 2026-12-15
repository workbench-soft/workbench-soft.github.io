import type { Camera } from 'three';
import type { EditorState } from '../state.ts';
import { commitPose, explainRefusal, placementRefusal } from './commit.ts';
import { isPart } from '../../shared/machine.ts';
import { centerOf, liftedPart, movedPart, panTarget, turnedPart } from './drag.ts';
import { finishSpatialGroup, previewSpatialGroup } from './group-drag.ts';
import { toScreen } from './overlay-2d.ts';
import { rayAt } from './pick.ts';
import { saveSpatialView, spatialSession, type Drag } from './session.ts';
import { ORBIT_PER_PIXEL } from './touch.ts';
import { clampPitch } from './view-store.ts';

export function moveSpatialPointer(s: EditorState, drag: Drag, camera: Camera, e: PointerEvent) {
  if (drag.pointer !== e.pointerId) return;
  const session = spatialSession(s);
  if (drag.mode === 'orbit' || drag.mode === 'pan') {
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    Object.assign(drag, { x: e.clientX, y: e.clientY });
    if (drag.mode === 'pan' || session.view !== 'perspective') panTarget(s, camera, dx, dy);
    else {
      session.yaw -= dx * ORBIT_PER_PIXEL;
      session.pitch = clampPitch(session.pitch + dy * ORBIT_PER_PIXEL);
    }
    return s.invalidate();
  }
  const r = s.board.getBoundingClientRect();
  const centre = toScreen(camera, centerOf(drag.base), s.width, s.height);
  const next =
    drag.mode === 'move'
      ? movedPart(s, drag, rayAt(s, camera, e))
      : drag.mode === 'height'
        ? liftedPart(s, drag, e.clientY)
        : turnedPart(drag, { x: centre.x + r.left, y: centre.y + r.top }, e);
  if (!next || !isPart(next)) return;
  if (drag.mode !== 'turn' && previewSpatialGroup(s, drag, next)) {
    drag.moved = true;
  } else {
    const found = placementRefusal(s, next);
    if (found) return explainRefusal(s, found);
    drag.moved = true;
    s.current.set(next.id, next);
  }
  s.invalidate();
}

export function finishSpatialPointer(s: EditorState, commit: boolean) {
  const session = spatialSession(s);
  const drag = session.drag;
  session.drag = null;
  if (!drag) return;
  if (drag.mode === 'orbit' || drag.mode === 'pan') saveSpatialView(session);
  else if ('group' in drag && drag.group) finishSpatialGroup(s, drag.group, commit);
  else if (drag.moved) {
    const next = s.current.get(drag.base.id);
    if (commit && next) commitPose(s, drag.base, next);
    else if (s.design.space === 'spatial' && s.phase === 'edit') {
      const current = s.design.parts.find((part) => part.id === drag.base.id);
      if (current) s.current.set(current.id, { ...current });
      else s.current.delete(drag.base.id);
    }
  }
  s.invalidate();
}
