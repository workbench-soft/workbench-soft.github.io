import type { Ray } from 'three';
import { CHUTE, drawnMesh, MAX_PATH_POINTS, pathFailure } from '../../shared/machine-drawn-path.ts';
import { add, length, sub, type V3 } from '../../shared/machine-tunnel-frame.ts';
import { drawnPathCopy } from '../drawn-path-copy.ts';
import { drawing, drawingStatus, drawsPath, setDrawing } from '../drawn-path-draft.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { fill } from '../i18n/define.ts';
import { updatePlacement } from '../placement-ui.ts';
import type { EditorState } from '../state.ts';
import { explainRefusal, placeSpatial } from './commit.ts';
import { createGhost } from './ghost.ts';
import { spatialSession } from './session.ts';
import { pickStrokePlane } from './stroke-plane-pick.ts';
import { IDENTITY, type SpatialView } from './types.ts';

const AXES = { perspective: 'xz', top: 'xz', front: 'xy', side: 'yz' } as const satisfies Record<SpatialView, string>;
/** A press this near to the last point takes that point back. */
const TAKE_BACK = 12;

/** The next point: on the level of the build height, or in the plane of a front or side view. */
function aimAt(s: EditorState, ray: Ray): V3 | undefined {
  const { view, gridY, target } = spatialSession(s);
  const axes = AXES[view];
  // The points run along the floor of the chute, so its underside stands on the build height.
  const level = gridY - CHUTE.wall;
  const last = drawing(s).points.at(-1) ?? [target[0], level, 0];
  return pickStrokePlane({ axes, anchor: axes === 'xz' ? [last[0], level, last[2]] : last }, ray, s.gridStep);
}

/** Shows the chute with the point under the pointer, checked like any other part. */
export function aimChute(s: EditorState, points: readonly V3[], aim?: V3) {
  setDrawing(s, points, aim);
  const { path } = drawing(s);
  const mesh = drawnMesh(path);
  const drawn = points.length + Number(!!aim) > 1;
  spatialSession(s).ghost = drawn && mesh ? createGhost(s, add(points[0], mesh.centre), IDENTITY) : null;
}

export function hoverChute(s: EditorState, ray: Ray) {
  aimChute(s, drawing(s).points, aimAt(s, ray));
}

export function removeLastPoint(s: EditorState): boolean {
  const { points } = drawing(s);
  if (!drawsPath(s) || !points.length) return false;
  aimChute(s, points.slice(0, -1));
  updateFeedback('notice', drawingStatus(s));
  updatePlacement(s);
  s.invalidate();
  return true;
}

/** Adds the point under the pointer; a point that can't join the chute says why. */
export function addChutePoint(s: EditorState, ray: Ray) {
  const { points } = drawing(s);
  const next = aimAt(s, ray);
  if (!next) return;
  const last = points.at(-1);
  if (last && length(sub(next, last)) < TAKE_BACK) return void removeLastPoint(s);
  const copy = drawnPathCopy();
  if (points.length >= MAX_PATH_POINTS) return updateFeedback('notice', fill(copy.full, { n: MAX_PATH_POINTS }));
  aimChute(s, points, next);
  const { ghost } = spatialSession(s);
  if (points.length && pathFailure(drawing(s).path)) updateFeedback('notice', copy.bend);
  else if (ghost?.reason) updateFeedback('notice', ghost.reason);
  else if (ghost?.refusal) explainRefusal(s, ghost.refusal);
  else {
    aimChute(s, [...points, next]);
    updateFeedback('notice', drawingStatus(s));
  }
  updatePlacement(s);
}

/** Puts the drawn chute down as one part; undefined when nothing is being drawn. */
export function finishChute(s: EditorState): boolean | undefined {
  const { points } = drawing(s);
  if (!drawsPath(s) || !points.length) return undefined;
  if (points.length < 2) {
    updateFeedback('notice', drawnPathCopy().second);
    return false;
  }
  aimChute(s, points);
  const { ghost } = spatialSession(s);
  if (!ghost || !placeSpatial(s, ghost.center, ghost.q)) return false;
  spatialSession(s).ghost = null;
  setDrawing(s, []);
  updatePlacement(s);
  s.invalidate();
  return true;
}
