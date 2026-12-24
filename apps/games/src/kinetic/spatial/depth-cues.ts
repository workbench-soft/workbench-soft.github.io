import { Ray, Vector3 } from 'three';
import { bounds, extents, orientedBox, type Solid } from './solid.ts';
import type { SpatialView, Vec3 } from './types.ts';

/** Drop line from a part's lowest point to the floor, and the shadow that marks its spot in depth. */
export function dropLine(solid: Pick<Solid, 'center' | 'half' | 'q'>, floorY: number) {
  const [ex, ey, ez] = extents(solid);
  const [x, y, z] = solid.center;
  const bottom = y + ey;
  return {
    from: [x, bottom, z] as Vec3,
    to: [x, floorY, z] as Vec3,
    /** Gap between the part and the floor; the line hides at 0. */
    lift: Math.max(0, floorY - bottom),
    shadow: { center: [x, floorY, z] as Vec3, radius: Math.max(ex, ez) },
  };
}

/** Solids that cross the sight line from the eye to the target, drawn see-through so a tunnel shows inside. */
export function occluders(eye: Vec3, target: Vec3, solids: Iterable<Solid>, skip: ReadonlySet<string>): string[] {
  const from = new Vector3(...eye);
  const toward = new Vector3(...target).sub(from);
  const length = toward.length();
  if (length === 0) return [];
  const ray = new Ray(from, toward.normalize());
  const hit = new Vector3();
  const found: string[] = [];
  for (const solid of solids) {
    // A drawn chute is mostly open, so what lies in its channel stays in sight.
    if (skip.has(solid.id) || solid.mesh) continue;
    const box = orientedBox(solid);
    if (box.containsPoint(from) || (box.intersectRay(ray, hit) && hit.distanceTo(from) < length)) found.push(solid.id);
  }
  return found;
}

export const CUT_OPACITY = 0.25;
export const CUT_FADE_MS = 180;

/** Opacity of a see-through body `ms` after it started fading; reduced motion jumps to the end. */
export function cutOpacity(ms: number, reducedMotion: boolean): number {
  if (reducedMotion) return CUT_OPACITY;
  const t = Math.max(0, Math.min(1, ms / CUT_FADE_MS));
  return 1 - (1 - CUT_OPACITY) * t;
}

/** Axis toward the eye in each projection, in the physics frame (y grows downward). */
const TOWARD_EYE: Record<Exclude<SpatialView, 'perspective'>, { axis: 0 | 1 | 2; sign: 1 | -1 }> = {
  front: { axis: 2, sign: 1 },
  top: { axis: 1, sign: -1 },
  side: { axis: 0, sign: 1 },
};

/** Orthographic rays start directly above the target in the projection plane. */
export function cutawayEye(eye: Vec3, target: Vec3 | undefined, view: SpatialView): Vec3 {
  if (!target || view === 'perspective') return eye;
  const origin: [number, number, number] = [...target];
  origin[TOWARD_EYE[view].axis] = eye[TOWARD_EYE[view].axis];
  return origin;
}

/**
 * Whether the depth cut slider hides a solid in a projection. `cut` runs from 0 to 1 over the scene's
 * depth range `[near, far]` along the view; a solid wholly on the eye's side of the cut plane hides.
 */
export function hiddenByCut(solid: Solid, view: SpatialView, cut: number, range: { near: number; far: number }) {
  if (view === 'perspective' || cut >= 1) return false;
  const { axis, sign } = TOWARD_EYE[view];
  const depth = solid.center[axis] * sign - extents(solid)[axis];
  const plane = range.far + (range.near - range.far) * cut;
  return depth > plane;
}

const AXIS: Record<Exclude<SpatialView, 'perspective'>, { axis: 0 | 1 | 2; sign: 1 | -1 }> = {
  front: { axis: 2, sign: 1 },
  top: { axis: 1, sign: -1 },
  side: { axis: 0, sign: 1 },
};

/** Depth range of the scene along the view, for the depth cut slider. */
export function depthRange(solids: readonly Solid[], view: SpatialView) {
  if (view === 'perspective' || !solids.length) return { near: 0, far: 0 };
  const { axis, sign } = AXIS[view];
  const ends = solids.flatMap((solid) => {
    const { min, max } = bounds(solid);
    return [min[axis] * sign, max[axis] * sign];
  });
  return { near: Math.max(...ends), far: Math.min(...ends) };
}
