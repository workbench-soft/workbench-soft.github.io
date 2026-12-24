import { Raycaster, Vector2, Vector3, type Camera, type Ray } from 'three';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { drawsPath } from '../drawn-path-draft.ts';
import { placementDraft } from '../placement-draft.ts';
import type { EditorState } from '../state.ts';
import { hoverChute } from './chute-draw.ts';
import { chuteDistance, isChute, seatUnder } from './chute-pick.ts';
import { createGhost } from './ghost.ts';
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
    const solid = partSolid(part);
    if (!orientedBox(solid).intersectRay(ray, hit)) continue;
    const distance = isChute(solid) ? chuteDistance(solid, ray) : hit.distanceTo(ray.origin);
    if (distance !== null && distance < nearest) [nearest, best] = [distance, part.id];
  }
  return best;
}

/** Moves the placement ghost to the surface under the pointer, or to the grid at the current height. */
export function updateGhost(s: EditorState, ray: Ray) {
  const session = spatialSession(s);
  session.ghost = null;
  if (!s.placement) return;
  if (drawsPath(s)) return hoverChute(s, ray);
  const q = quatFromAngle(placementDraft(s).angle);
  const probe = { id: 'placement-preview', kind: s.placement, x: 0, y: 0, z: 0, a: 0, q };
  const solids = [...s.current.values()].map(partSolid);
  const surfaces = solids.filter((solid) => !solid.mesh).map((solid) => ({ id: solid.id, ...bounds(solid) }));
  const landing = land(ray, surfaces, session.gridY);
  const body = partSolid(probe);
  const reach = landing ? ray.origin.distanceTo(new Vector3(...landing.point)) : Infinity;
  const seat = seatUnder(ray, solids, reach, extents(body), !!body.ball);
  if (!landing && !seat) return;
  const center = seat ?? snapToGrid(restOn(landing!, extents(body)), s.gridStep);
  return (session.ghost = createGhost(s, center, q)) ?? undefined;
}
