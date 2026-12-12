import { Raycaster, Vector2, Vector3, type Camera, type Ray } from 'three';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { placementDraft } from '../placement-draft.ts';
import type { EditorState } from '../state.ts';
import { placementRefusal } from './commit.ts';
import { ghostContext } from './ghost.ts';
import { land, pointerRay, restOn } from './ray.ts';
import { spatialSession } from './session.ts';
import { bounds, extents, orientedBox } from './solid.ts';
import { partSolid } from './solids.ts';
import { snapToGrid } from './snap.ts';

export type Pointer = { clientX: number; clientY: number };

/** Normalised device coordinates of a pointer over the board. */
export function ndc(s: EditorState, e: Pointer) {
  const r = s.board.getBoundingClientRect();
  return new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}

export const rayAt = (s: EditorState, camera: Camera, e: Pointer): Ray => {
  const p = ndc(s, e);
  return pointerRay(camera, p.x, p.y);
};

export function caster(s: EditorState, camera: Camera, e: Pointer) {
  const result = new Raycaster();
  result.setFromCamera(ndc(s, e), camera);
  return result;
}

/** The nearest part under the pointer, by its oriented box. */
export function pickPart(s: EditorState, ray: Ray): string | null {
  let best: string | null = null;
  let nearest = Infinity;
  const hit = new Vector3();
  for (const part of s.current.values()) {
    if (!orientedBox(partSolid(part)).intersectRay(ray, hit)) continue;
    const distance = hit.distanceTo(ray.origin);
    if (distance < nearest) [nearest, best] = [distance, part.id];
  }
  return best;
}

/** Moves the placement ghost to the surface under the pointer, or to the grid at the current height. */
export function updateGhost(s: EditorState, ray: Ray) {
  const session = spatialSession(s);
  session.ghost = null;
  if (!s.placement) return;
  const q = quatFromAngle(placementDraft(s).angle);
  const probe = { id: 'placement-preview', kind: s.placement, x: 0, y: 0, z: 0, a: 0, q };
  const surfaces = [...s.current.values()].map((part) => ({ id: part.id, ...bounds(partSolid(part)) }));
  const landing = land(ray, surfaces, session.gridY);
  if (!landing) return;
  const center = snapToGrid(restOn(landing, extents(partSolid(probe))), s.gridStep);
  const refusal = placementRefusal(s, { ...probe, x: center[0], y: center[1], z: center[2] });
  return (session.ghost = { center, q, refusal, context: ghostContext(s) });
}
