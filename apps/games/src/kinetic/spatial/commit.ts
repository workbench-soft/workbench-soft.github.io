import { isPart, type Part } from '../../shared/machine.ts';
import { partName } from '../part-name.ts';
import { samePose } from '../../shared/machine-edit-base.ts';
import { locked } from '../../shared/machine-levels.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { forgetPlacement, rememberPlacement } from '../placement-confirmation.ts';
import { updatePlacement } from '../placement-ui.ts';
import { canEditScene } from '../scene-edit-guard.ts';
import type { EditorState } from '../state.ts';
import { refusal, type Refusal } from './overlap.ts';
import { spatialSession } from './session.ts';
import { BUILD_SPACE, partSolid, sceneSolids } from './solids.ts';
import { spatialCopy } from './spatial-copy.ts';
import { spatialPlacementCandidate } from './placement-candidate.ts';
import type { Quat, Vec3 } from './types.ts';

const nameOf = (s: EditorState) => (id: string) => {
  const part = s.design.parts.find((p) => p.id === id);
  return part ? partName(part.kind) : id;
};

/** Why `part` can't stand where it is, checked against every other body and the build space. */
export function placementRefusal(s: EditorState, part: Part): Refusal | null {
  return refusal(partSolid(part), sceneSolids(s, part.id), BUILD_SPACE);
}

/** Tells the person why, and marks the blocking body red for a moment. */
export function explainRefusal(s: EditorState, found: Refusal) {
  updateFeedback('notice', spatialCopy().refusal(found, nameOf(s)));
  spatialSession(s).refusal = 'id' in found ? { id: found.id, until: performance.now() + 1500 } : null;
  s.invalidate();
}

/** Places the chosen library part at a spatial pose; refused spots explain themselves. */
export function placeSpatial(s: EditorState, center: Vec3, q: Quat): boolean {
  const candidate = spatialPlacementCandidate(s, center, q);
  if (candidate.reason || !candidate.part) {
    updateFeedback('notice', candidate.reason);
    return false;
  }
  if (candidate.refusal) {
    explainRefusal(s, candidate.refusal);
    return false;
  }
  const part = { ...candidate.part, id: crypto.randomUUID() };
  rememberPlacement(s, part);
  const sent = s.send({ t: 'put', part });
  if (!sent) forgetPlacement(s);
  updatePlacement(s);
  return sent;
}

/** Sends a moved or turned part; the preview snaps back when the room can't take it. */
export function commitPose(s: EditorState, base: Part, next: Part): boolean {
  const restore = () => {
    s.current.set(base.id, { ...base });
    s.invalidate();
  };
  if (!canEditScene(s) || locked(base.id) || !isPart(next) || samePose(base, next)) {
    restore();
    return false;
  }
  const found = placementRefusal(s, next);
  if (found) {
    explainRefusal(s, found);
    restore();
    return false;
  }
  if (!s.send({ t: 'edit', base, part: next })) {
    restore();
    return false;
  }
  s.current.set(next.id, { ...next });
  return true;
}
