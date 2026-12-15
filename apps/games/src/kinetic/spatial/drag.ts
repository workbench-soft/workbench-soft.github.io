import { Plane, Vector3, type Camera, type Ray } from 'three';
import type { Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { axisMovedPart } from './axis-drag.ts';
import { turn } from './rotation.ts';
import { spatialSession, type Drag } from './session.ts';
import { snapToGrid } from './snap.ts';
import { DRAG_AXES, IDENTITY, partQuat, type SpatialView, type Vec3 } from './types.ts';

/** Physics-frame normal of the plane a drag slides on in each view. */
const NORMAL: Record<SpatialView, Vec3> = {
  perspective: [0, -1, 0],
  front: [0, 0, 1],
  top: [0, -1, 0],
  side: [1, 0, 0],
};
const INDEX = { x: 0, y: 1, z: 2 } as const;

export function dragPlane(view: SpatialView, through: Vec3) {
  return new Plane().setFromNormalAndCoplanarPoint(new Vector3(...NORMAL[view]), new Vector3(...through));
}

export const centerOf = (part: Part): Vec3 => [part.x, part.y, part.z ?? 0];

/** Where the pointer meets the drag plane of the view, or null when the ray runs along it. */
export function onPlane(view: SpatialView, base: Part, ray: Ray): Vec3 | null {
  const hit = ray.intersectPlane(dragPlane(view, centerOf(base)), new Vector3());
  return hit ? (hit.toArray() as Vec3) : null;
}

/** Pose under a move drag: only the view's own axes change, snapped to the grid. */
export function movedPart(s: EditorState, drag: Extract<Drag, { mode: 'move' }>, ray: Ray): Part | null {
  if (drag.axisDrag) return axisMovedPart(drag.base, drag.axisDrag, ray, s.gridStep);
  const { view } = spatialSession(s);
  const point = onPlane(view, drag.base, ray);
  if (!point) return null;
  const next = [...centerOf(drag.base)] as [number, number, number];
  for (const axis of DRAG_AXES[view]) next[INDEX[axis]] = point[INDEX[axis]] - drag.grab[INDEX[axis]];
  const snapped = snapToGrid(next, s.gridStep);
  for (const axis of DRAG_AXES[view]) next[INDEX[axis]] = snapped[INDEX[axis]];
  const [x, y, z] = next;
  return { ...drag.base, x, y, z };
}

/** Pose under a height drag: screen pixels down move the part down (y grows downward). */
export function liftedPart(s: EditorState, drag: Extract<Drag, { mode: 'height' }>, clientY: number): Part {
  const y = drag.base.y + (clientY - drag.y) / spatialSession(s).scale;
  return { ...drag.base, y: s.gridStep ? Math.round(y / s.gridStep) * s.gridStep : y };
}

/** Pose under a gizmo drag: the angle swept around the part's screen centre, 15° steps unless Alt. */
export function turnedPart(
  drag: Extract<Drag, { mode: 'turn' }>,
  centre: { x: number; y: number },
  e: { clientX: number; clientY: number; altKey: boolean },
): Part {
  const angle = (Math.atan2(e.clientY - centre.y, e.clientX - centre.x) * 180) / Math.PI;
  const q = turn(drag.base.q ?? IDENTITY, drag.axis, angle - drag.angle, e.altKey);
  return { ...drag.base, q: partQuat(q), a: 0 };
}

/** Moves the view target with the pointer, in the camera's own plane. */
export function panTarget(s: EditorState, camera: Camera, dx: number, dy: number) {
  const session = spatialSession(s);
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const move = right.multiplyScalar(-dx / session.scale).add(up.multiplyScalar(dy / session.scale));
  const [x, y, z] = session.target;
  session.target = [x + move.x, y - move.y, z + move.z];
}
